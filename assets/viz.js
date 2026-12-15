/* Visualizer engine: a frame player plus SVG renderers.
 *
 * A visualizer records a list of frames (snapshots). Each frame has a `msg`
 * explaining the step and `parts`: things to draw, stacked top to bottom.
 * Part types: bars, rows, list, tree, graph, grid, chart, text.
 */
(function () {
  const REG = {};
  const live = new Set();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clone = (o) => (typeof structuredClone === "function" ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
  const textW = (s, px = 7.6) => String(s).length * px;

  // ================= Player + controls =================
  function createViz(root, opts = {}) {
    root.innerHTML = `
      <div class="viz-controls"></div>
      <div class="viz-stage" aria-live="off"></div>
      ${opts.legend ? `<div class="legend">${opts.legend.map(([l, c]) => `<span style="--c:${c}">${esc(l)}</span>`).join("")}</div>` : ""}
      <div class="viz-foot">
        <div class="viz-player">
          <button class="vbtn" data-a="first" title="First step" aria-label="First step">⏮</button>
          <button class="vbtn" data-a="prev" title="Previous step" aria-label="Previous step">◀</button>
          <button class="vbtn primary" data-a="play" title="Play" aria-label="Play">▶</button>
          <button class="vbtn" data-a="next" title="Next step" aria-label="Next step">▶|</button>
          <label title="Speed">🐢<input type="range" min="1" max="10" value="${opts.speed || 5}" aria-label="Speed">🐇</label>
        </div>
        <span class="viz-step"></span>
        <div class="viz-msg" role="status" aria-live="polite"></div>
      </div>`;
    const controls = root.querySelector(".viz-controls");
    const stage = root.querySelector(".viz-stage");
    const msgEl = root.querySelector(".viz-msg");
    const stepEl = root.querySelector(".viz-step");
    const playBtn = root.querySelector('[data-a="play"]');
    const speed = root.querySelector('input[type=range]');
    let frames = [{ msg: "", parts: [] }], i = 0, timer = null, onDone = null;

    const api = {
      root, controls, stage,
      get index() { return i; }, get frames() { return frames; },
      show(k) {
        i = Math.max(0, Math.min(frames.length - 1, k));
        const f = frames[i];
        stage.innerHTML = draw(f.parts || []);
        msgEl.innerHTML = f.msg || "";
        stepEl.textContent = frames.length > 1 ? `step ${i + 1}/${frames.length}` : "";
        root.querySelectorAll('[data-a="first"],[data-a="prev"]').forEach((b) => (b.disabled = i === 0));
        root.querySelector('[data-a="next"]').disabled = i >= frames.length - 1;
        playBtn.disabled = frames.length < 2;
        if (opts.afterDraw) opts.afterDraw(api, f);
      },
      setFrames(fr, { autoplay = true, done = null } = {}) {
        api.stop();
        frames = fr.length ? fr : [{ msg: "", parts: [] }];
        onDone = done;
        api.show(0);
        if (autoplay && frames.length > 1) api.play();
        else if (frames.length <= 1 && onDone) { const d = onDone; onDone = null; d(); }
      },
      // Show a single static frame (no animation)
      still(frame) { api.setFrames([frame], { autoplay: false }); },
      play() {
        if (i >= frames.length - 1) api.show(0);
        playBtn.textContent = "⏸"; playBtn.setAttribute("aria-label", "Pause");
        const tick = () => {
          if (i >= frames.length - 1) { api.stop(); if (onDone) { const d = onDone; onDone = null; d(); } return; }
          api.show(i + 1);
          timer = setTimeout(tick, delay());
        };
        timer = setTimeout(tick, delay());
        live.add(api);
      },
      stop() {
        clearTimeout(timer); timer = null;
        playBtn.textContent = "▶"; playBtn.setAttribute("aria-label", "Play");
        live.delete(api);
      },
      busy() { return !!timer; },
      // ---- control builders ----
      button(label, fn, cls = "") {
        const b = document.createElement("button");
        b.className = "vbtn " + cls; b.type = "button"; b.textContent = label;
        b.addEventListener("click", () => { api.finish(); fn(); });
        controls.appendChild(b); return b;
      },
      input(placeholder, value = "", type = "text", cls = "") {
        const inp = document.createElement("input");
        inp.type = type; inp.placeholder = placeholder; inp.value = value; inp.className = cls;
        inp.setAttribute("aria-label", placeholder);
        controls.appendChild(inp); return inp;
      },
      select(options, value, label) {
        const wrap = document.createElement("label");
        if (label) wrap.append(label + " ");
        const s = document.createElement("select");
        options.forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; s.appendChild(o); });
        if (value != null) s.value = value;
        wrap.appendChild(s); controls.appendChild(wrap); return s;
      },
      sep() { const d = document.createElement("span"); d.className = "sep"; controls.appendChild(d); },
      // Jump to the end of a running animation so a new operation starts from final state
      finish() {
        if (timer || i < frames.length - 1) {
          api.stop();
          const d = onDone; onDone = null;
          api.show(frames.length - 1);
          if (d) d();
        }
      },
    };
    root.querySelector('[data-a="first"]').onclick = () => { api.stop(); api.show(0); };
    root.querySelector('[data-a="prev"]').onclick = () => { api.stop(); api.show(i - 1); };
    root.querySelector('[data-a="next"]').onclick = () => { api.stop(); api.show(i + 1); if (i >= frames.length - 1 && onDone) { const d = onDone; onDone = null; d(); } };
    playBtn.onclick = () => (timer ? api.stop() : api.play());
    const delay = () => [1400, 1100, 850, 650, 480, 340, 230, 150, 90, 45][speed.value - 1];
    return api;
  }

  // ================= Frame recorder =================
  // rec(msg, ...parts) pushes a deep copy so later mutations don't change earlier frames.
  function recorder() {
    const frames = [];
    const rec = (msg, ...parts) => { frames.push({ msg, parts: clone(parts.flat().filter(Boolean)) }); };
    rec.frames = frames;
    return rec;
  }

  // ================= Drawing =================
  function draw(parts) {
    let y = 0, w = 0, body = "";
    const gap = 22;
    const drawn = parts.map((p) => (R[p.type] ? R[p.type](p) : { w: 0, h: 0, body: "" }));
    drawn.forEach((d) => { w = Math.max(w, d.w); });
    drawn.forEach((d, k) => {
      if (!d.h) return;
      const x = Math.max(0, (w - d.w) / 2);
      body += `<g transform="translate(${x},${y})">${d.body}</g>`;
      y += d.h + (k < drawn.length - 1 ? gap : 0);
    });
    if (!y) return `<p style="color:var(--muted);text-align:center;margin:40px 0">Nothing to show yet.</p>`;
    const pad = 8;
    return `<svg viewBox="${-pad} ${-pad} ${w + pad * 2} ${y + pad * 2}" width="${w + pad * 2}" role="img">${body}</svg>`;
  }

  const R = {};

  // ---- text: a caption line ----
  R.text = (p) => {
    const lines = [].concat(p.text);
    const w = Math.max(...lines.map((l) => textW(l, 7.4))) + 10;
    return { w, h: lines.length * 20, body: lines.map((l, k) => `<text x="${w / 2}" y="${k * 20 + 12}" class="v-txt" style="font-family:system-ui">${esc(l)}</text>`).join("") };
  };

  // ---- bars: arrays shown as bar heights ----
  // p.arr: numbers; p.labels: optional text per bar; p.cls: {index: class}; p.marks: {index: "i"}
  R.bars = (p) => {
    const n = p.arr.length, max = Math.max(1, ...p.arr.map(Math.abs));
    const bw = n > 40 ? 10 : n > 24 ? 16 : n > 14 ? 26 : 36, gap = n > 40 ? 2 : 4;
    const H = p.height || 190, labelH = n <= 24 ? 18 : 0, markH = 18;
    const w = n * (bw + gap) - gap;
    let b = "";
    p.arr.forEach((v, k) => {
      const h = Math.max(3, (Math.abs(v) / max) * (H - 4));
      const x = k * (bw + gap), y = H - h;
      const c = (p.cls && p.cls[k]) || "";
      b += `<rect class="v-bar ${c}" x="${x}" y="${y}" width="${bw}" height="${h}" rx="3"/>`;
      if (labelH) b += `<text class="v-txt" x="${x + bw / 2}" y="${H + 11}">${esc(p.labels ? p.labels[k] : v)}</text>`;
      if (p.marks && p.marks[k]) b += `<text class="v-ptr" x="${x + bw / 2}" y="${H + labelH + 12}">${esc(p.marks[k])}</text>`;
    });
    if (p.range) {
      const [lo, hi] = p.range;
      if (lo <= hi) b = `<rect x="${lo * (bw + gap) - 2}" y="-4" width="${(hi - lo + 1) * (bw + gap) - gap + 4}" height="${H + 6}" rx="6" fill="var(--accent-soft)"/>` + b;
    }
    return { w: Math.max(w, 40), h: H + labelH + (p.marks ? markH : 0), body: b };
  };

  // ---- rows: labeled rows of boxes (arrays, buckets, stacks, tables) ----
  // p.rows: [{label, cells:[{t, cls, sub, top, bot} | null], cellW}]; p.title
  R.rows = (p) => {
    const rows = p.rows || [];
    const labelW = Math.max(0, ...rows.map((r) => (r.label ? textW(r.label, 7.2) + 14 : 0)));
    const allCells = rows.flatMap((r) => r.cells).filter(Boolean);
    const cw = p.cellW || Math.max(34, Math.min(140, Math.max(...allCells.map((c) => textW(c.t ?? "", 8) + 16), 34)));
    const ch = 34, rowGap = p.rowGap ?? 30;
    let y = 0, w = 0, b = "";
    if (p.title) { b += `<text class="v-lbl" x="0" y="12">${esc(p.title)}</text>`; y = 22; }
    rows.forEach((r) => {
      const hasTop = r.cells.some((c) => c && c.top);
      if (hasTop) y += 16;
      if (r.label) b += `<text class="v-lbl" x="0" y="${y + ch / 2 + 4}">${esc(r.label)}</text>`;
      const cwr = r.cellW || cw;
      r.cells.forEach((c, k) => {
        const x = labelW + k * (cwr + 6);
        if (!c) return;
        b += `<rect class="v-box ${c.cls || ""}" x="${x}" y="${y}" width="${cwr}" height="${ch}"/>`;
        b += `<text class="v-txt" x="${x + cwr / 2}" y="${y + ch / 2 + 1}">${esc(c.t ?? "")}</text>`;
        if (c.sub != null) b += `<text class="v-sub" x="${x + cwr / 2}" y="${y + ch + 13}">${esc(c.sub)}</text>`;
        if (c.top) b += `<text class="v-ptr" x="${x + cwr / 2}" y="${y - 5}">${esc(c.top)}</text>`;
        if (c.arrow && k < r.cells.length - 1) b += arrow(x + cwr, y + ch / 2, x + cwr + 6, y + ch / 2);
      });
      w = Math.max(w, labelW + r.cells.length * (cwr + 6) - 6);
      const hasSub = r.cells.some((c) => c && (c.sub != null));
      y += ch + (hasSub ? 18 : 0) + rowGap;
    });
    return { w: Math.max(w, 40), h: Math.max(0, y - rowGap), body: b };
  };

  function arrow(x1, y1, x2, y2, cls = "", head = true) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 7;
    const hx = x2 - L * Math.cos(a - 0.45), hy = y2 - L * Math.sin(a - 0.45);
    const gx = x2 - L * Math.cos(a + 0.45), gy = y2 - L * Math.sin(a + 0.45);
    return `<line class="v-edge ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` +
      (head ? `<path class="v-edge ${cls}" d="M${hx},${hy} L${x2},${y2} L${gx},${gy}"/>` : "");
  }

  // ---- list: linked nodes ----
  // p.nodes: [{t, cls}], p.kind: single|double|circular|dcircular, p.ptrs: {index: "head"}, p.vertical (stack)
  R.list = (p) => {
    const nodes = p.nodes || [];
    const nw = Math.max(46, ...nodes.map((n) => textW(n.t, 8) + 18)), nh = 38, gap = p.kind && p.kind.includes("d") ? 46 : 40;
    let b = "";
    const top = 22;
    if (!nodes.length) {
      b += `<text class="v-txt" x="70" y="${top + 18}" style="font-family:system-ui">${esc(p.empty || "(empty)")}</text>`;
      return { w: 140, h: top + nh + 10, body: b };
    }
    const dbl = p.kind === "double" || p.kind === "dcircular";
    const circ = p.kind === "circular" || p.kind === "dcircular";
    nodes.forEach((n, k) => {
      const x = k * (nw + gap);
      b += `<rect class="v-box ${n.cls || ""}" x="${x}" y="${top}" width="${nw}" height="${nh}"/>`;
      b += `<text class="v-txt" x="${x + nw / 2}" y="${top + nh / 2 + 1}">${esc(n.t)}</text>`;
      if (n.sub != null) b += `<text class="v-sub" x="${x + nw / 2}" y="${top + nh + 14}">${esc(n.sub)}</text>`;
      const pl = p.ptrs && p.ptrs[k];
      if (pl) b += `<text class="v-ptr" x="${x + nw / 2}" y="${top - 8}">${esc(pl)}</text>`;
      if (k < nodes.length - 1) {
        if (dbl) {
          b += arrow(x + nw, top + nh / 2 - 6, x + nw + gap, top + nh / 2 - 6);
          b += arrow(x + nw + gap, top + nh / 2 + 6, x + nw, top + nh / 2 + 6);
        } else b += arrow(x + nw, top + nh / 2, x + nw + gap, top + nh / 2);
      }
    });
    const lastX = (nodes.length - 1) * (nw + gap);
    let h = top + nh + (nodes.some((n) => n.sub != null) ? 18 : 6);
    if (circ) {
      const y0 = top + nh, yb = top + nh + 22;
      b += `<path class="v-edge" d="M${lastX + nw / 2},${y0} L${lastX + nw / 2},${yb} L${nw / 2},${yb}"/>`;
      b += arrow(nw / 2, yb, nw / 2, y0 + 1);
      h = yb + 10;
    } else if (!p.noNull) {
      b += `<text class="v-sub" x="${lastX + nw + 22}" y="${top + nh / 2 + 4}">null</text>`;
    }
    return { w: lastX + nw + (circ || p.noNull ? 0 : 44), h, body: b };
  };

  // ---- tree ----
  // p.root: {t, cls, ch:[node|null], el (edge label), ecls (edge class), sub}; p.binary keeps left/right slots
  // p.roots: forest. Node shape: circle, or rounded rect when p.box or the label is long.
  R.tree = (p) => {
    const roots = p.roots || (p.root ? [p.root] : []);
    if (!roots.length) return R.text({ text: p.empty || "(empty tree)" });
    const levelH = p.levelH || 66;
    let maxLen = 1;
    const walk = (n, f) => { if (!n) return; f(n); (n.ch || []).forEach((c) => walk(c, f)); };
    roots.forEach((r) => walk(r, (n) => { maxLen = Math.max(maxLen, String(n.t).length); }));
    const box = p.box || maxLen > 3;
    const nw = box ? Math.max(40, maxLen * 8.4 + 16) : 36, nh = box ? 32 : 36;
    const slot = nw + (p.spread ?? 14);
    let cursor = 0, depthMax = 0;
    // assign x by in-order position (binary) or leaf order (general)
    const place = (n, d) => {
      if (!n) return;
      n._d = d; depthMax = Math.max(depthMax, d);
      const ch = n.ch || [];
      if (p.binary) {
        const [l, r] = [ch[0] || null, ch[1] || null];
        if (l) place(l, d + 1);
        n._x = cursor++ * slot;
        if (r) place(r, d + 1);
      } else {
        const real = ch.filter(Boolean);
        if (!real.length) { n._x = cursor++ * slot; return; }
        real.forEach((c) => place(c, d + 1));
        n._x = (real[0]._x + real[real.length - 1]._x) / 2;
      }
    };
    roots.forEach((r, k) => { place(r, 0); if (k < roots.length - 1) cursor += 0.6; });
    let edges = "", nodesSvg = "";
    const yOf = (d) => 24 + d * levelH;
    const emit = (n) => {
      if (!n) return;
      const x = n._x + nw / 2, y = yOf(n._d);
      (n.ch || []).forEach((c) => {
        if (!c) return;
        const cx = c._x + nw / 2, cy = yOf(c._d);
        edges += `<line class="v-edge ${c.ecls || ""}" x1="${x}" y1="${y}" x2="${cx}" y2="${cy}"/>`;
        if (c.el != null) {
          const mx = (x + cx) / 2, my = (y + cy) / 2;
          edges += `<rect x="${mx - 9}" y="${my - 9}" width="18" height="16" rx="4" fill="var(--panel)"/><text class="v-txt" x="${mx}" y="${my - 1}" style="font-size:11px;fill:var(--accent)">${esc(c.el)}</text>`;
        }
        emit(c);
      });
      const shape = box
        ? `<rect class="v-node ${n.cls || ""}" x="${x - nw / 2}" y="${y - nh / 2}" width="${nw}" height="${nh}" rx="8"/>`
        : `<circle class="v-node ${n.cls || ""}" cx="${x}" cy="${y}" r="${nh / 2}"/>`;
      nodesSvg += shape + `<text class="v-txt" x="${x}" y="${y + 1}">${esc(n.t)}</text>`;
      if (n.sub != null) nodesSvg += `<text class="v-sub" x="${x}" y="${y + nh / 2 + 13}">${esc(n.sub)}</text>`;
      if (n.top != null) nodesSvg += `<text class="v-ptr" x="${x}" y="${y - nh / 2 - 6}">${esc(n.top)}</text>`;
    };
    roots.forEach(emit);
    const w = Math.max(nw, (cursor - 1) * slot + nw);
    return { w, h: yOf(depthMax) + nh / 2 + 22, body: edges + nodesSvg };
  };

  // ---- graph: nodes at fixed positions (x,y in 0..1) ----
  R.graph = (p) => {
    const W = p.w || 560, H = p.h || 300, r = 19;
    const pos = {};
    p.nodes.forEach((n) => { pos[n.id] = [30 + n.x * (W - 60), 30 + n.y * (H - 60)]; });
    let b = "";
    (p.edges || []).forEach((e) => {
      const [x1, y1] = pos[e.a], [x2, y2] = pos[e.b];
      const a = Math.atan2(y2 - y1, x2 - x1);
      let sx = x1 + r * Math.cos(a), sy = y1 + r * Math.sin(a), ex = x2 - r * Math.cos(a), ey = y2 - r * Math.sin(a);
      // offset a pair of opposite directed edges so both are visible
      if (e.bend) { const o = 7, nx = -Math.sin(a) * o, ny = Math.cos(a) * o; sx += nx; sy += ny; ex += nx; ey += ny; }
      b += arrow(sx, sy, ex, ey, e.cls || "", !!p.directed);
      if (e.w != null) {
        const mx = (sx + ex) / 2, my = (sy + ey) / 2, off = e.bend ? 10 : 0;
        const lx = mx - Math.sin(a) * off, ly = my + Math.cos(a) * off;
        b += `<rect x="${lx - 11}" y="${ly - 9}" width="22" height="17" rx="4" fill="var(--panel)" stroke="var(--line)"/><text class="v-txt" x="${lx}" y="${ly}" style="font-size:11px">${esc(e.w)}</text>`;
      }
    });
    p.nodes.forEach((n) => {
      const [x, y] = pos[n.id];
      b += `<circle class="v-node ${n.cls || ""}" cx="${x}" cy="${y}" r="${r}"/><text class="v-txt" x="${x}" y="${y + 1}">${esc(n.t ?? n.id)}</text>`;
      if (n.sub != null) b += `<text class="v-ptr" x="${x}" y="${y - r - 6}">${esc(n.sub)}</text>`;
    });
    return { w: W, h: H, body: b };
  };

  // ---- grid: cells[r][c] = class name ----
  R.grid = (p) => {
    const rows = p.cells.length, cols = p.cells[0].length, s = p.size || 24;
    let b = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      b += `<rect class="v-cell ${p.cells[r][c]}" data-r="${r}" data-c="${c}" x="${c * s}" y="${r * s}" width="${s}" height="${s}"/>`;
    }
    return { w: cols * s, h: rows * s, body: b };
  };

  // ---- chart: line chart ----
  R.chart = (p) => {
    const W = p.w || 600, H = p.h || 280, L = 48, B = 34, T = 10, Rr = 120;
    const pw = W - L - Rr, ph = H - B - T;
    const xmax = p.xmax, ymax = p.ymax;
    const X = (x) => L + (x / xmax) * pw, Y = (y) => T + ph - (Math.min(y, ymax) / ymax) * ph;
    let b = "";
    for (let k = 0; k <= 4; k++) {
      const yy = T + (ph * k) / 4;
      b += `<line class="v-grid" x1="${L}" x2="${L + pw}" y1="${yy}" y2="${yy}"/>`;
      b += `<text class="v-sub" x="${L - 6}" y="${yy + 4}" style="text-anchor:end">${fmt(ymax * (1 - k / 4))}</text>`;
    }
    b += `<line class="v-axis" x1="${L}" x2="${L + pw}" y1="${T + ph}" y2="${T + ph}"/><line class="v-axis" x1="${L}" x2="${L}" y1="${T}" y2="${T + ph}"/>`;
    for (let k = 0; k <= 4; k++) b += `<text class="v-sub" x="${L + (pw * k) / 4}" y="${T + ph + 16}">${fmt((xmax * k) / 4)}</text>`;
    if (p.xlabel) b += `<text class="v-sub" x="${L + pw / 2}" y="${H - 2}">${esc(p.xlabel)}</text>`;
    p.series.forEach((s, k) => {
      const d = s.pts.map(([x, y], j) => `${j ? "L" : "M"}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
      b += `<path class="v-line" d="${d}" stroke="${s.color}"/>`;
      b += `<rect x="${L + pw + 14}" y="${T + k * 20}" width="12" height="12" rx="3" fill="${s.color}"/><text class="v-sub" x="${L + pw + 32}" y="${T + k * 20 + 10}" style="text-anchor:start;fill:var(--ink)">${esc(s.name)}</text>`;
    });
    return { w: W, h: H, body: b };
  };
  function fmt(v) {
    if (v >= 1e6) return (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + "M";
    if (v >= 1e3) return (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + "k";
    return Math.round(v * 10) / 10 + "";
  }

  // ================= Helpers for visualizers =================
  const H = {
    rand(n, lo = 5, hi = 99) { return Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1))); },
    parseNums(s, max = 40) {
      return String(s).split(/[\s,]+/).map(Number).filter((x) => Number.isFinite(x)).slice(0, max).map((x) => Math.round(x));
    },
    parseWords(s, max = 16) { return String(s).split(/[\s,]+/).filter(Boolean).slice(0, max); },
    num(inp) { const v = parseInt(inp.value, 10); return Number.isFinite(v) ? v : null; },
    cells(arr, cls = {}, extra = {}) { return arr.map((t, k) => (t === null ? null : { t, cls: cls[k] || "", ...(extra[k] || {}) })); },
    arrow, esc, clone,
  };

  window.VIZ = {
    register(key, setup) { REG[key] = setup; },
    has(key) { return !!REG[key]; },
    mount(key, el) {
      const setup = REG[key];
      if (!setup) { el.innerHTML = `<p style="padding:16px;color:var(--muted)">Visualizer coming soon.</p>`; return; }
      setup(el, { createViz, recorder, H, R });
    },
    stopAll() { live.forEach((v) => v.stop()); live.clear(); },
    createViz, recorder, H, R, draw,
  };
})();
