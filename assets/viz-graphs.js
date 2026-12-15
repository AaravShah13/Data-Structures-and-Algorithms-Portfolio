/* Visualizers: graphs, pathfinding, growth charts, benchmarks, expressions, memory */
(function () {
  const { register, H } = window.VIZ;

  // ---------- Shared undirected graph ----------
  const UG = {
    nodes: [["A", 0.05, 0.25], ["B", 0.32, 0.02], ["C", 0.32, 0.52], ["D", 0.6, 0.22], ["E", 0.6, 0.78], ["F", 0.92, 0.05], ["G", 0.92, 0.5], ["H", 0.08, 0.92]],
    edges: [["A", "B"], ["A", "C"], ["A", "H"], ["B", "D"], ["C", "D"], ["C", "E"], ["D", "F"], ["D", "G"], ["E", "G"], ["H", "E"]],
  };
  const adj = (g) => { const m = {}; g.nodes.forEach(([n]) => (m[n] = [])); g.edges.forEach(([a, b]) => { m[a].push(b); m[b].push(a); }); Object.values(m).forEach((l) => l.sort()); return m; };
  const gPart = (g, ncls = {}, ecls = {}, subs = {}, opts = {}) => ({
    type: "graph", directed: !!opts.directed, w: opts.w || 560, h: opts.h || 300,
    nodes: g.nodes.map(([id, x, y]) => ({ id, x, y, cls: ncls[id] || "", sub: subs[id] })),
    edges: g.edges.map(([a, b, w]) => ({ a, b, w, cls: ecls[a + b] || ecls[b + a] || "", bend: opts.directed && g.edges.some(([p, q]) => p === b && q === a) })),
  });

  // ---------- Graph terminology ----------
  register("graphterms", (el, { createViz }) => {
    const v = createViz(el, { legend: [["selected", "var(--accent)"], ["neighbours", "var(--good)"], ["edges touching it", "var(--hl)"]] });
    const A = adj(UG);
    const pick = v.select(UG.nodes.map(([n]) => [n, n]), "C", "Vertex:");
    const show = v.select([["list", "Adjacency list"], ["matrix", "Adjacency matrix"]], "list", "Show:");
    const draw = () => {
      const n = pick.value, nc = { [n]: "acc" }, ec = {};
      A[n].forEach((m) => { nc[m] = "good"; ec[n + m] = "hl"; });
      const ids = UG.nodes.map(([x]) => x);
      const table = show.value === "list"
        ? { type: "rows", rowGap: 4, rows: ids.map((x) => ({ label: x + " →", cells: A[x].map((y) => ({ t: y, cls: x === n ? "hl" : "" })) })) }
        : { type: "rows", rowGap: 2, cellW: 28, rows: [{ label: "  ", cells: ids.map((y) => ({ t: y, cls: "acc" })) }].concat(ids.map((x) => ({ label: x, cells: ids.map((y) => ({ t: A[x].includes(y) ? 1 : 0, cls: x === n && A[x].includes(y) ? "hl" : "" })) }))) };
      v.still({ msg: `<b>${n}</b> has degree ${A[n].length}: it touches ${A[n].length} edges. Its neighbours (adjacent vertices) are ${A[n].join(", ")}. The graph has ${ids.length} vertices and ${UG.edges.length} edges.`, parts: [gPart(UG, nc, ec), table] });
    };
    pick.addEventListener("change", draw); show.addEventListener("change", draw);
    draw();
  });

  // ---------- BFS / DFS ----------
  register("bfsdfs", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["current", "var(--hl)"], ["waiting in queue/stack", "var(--accent)"], ["visited", "var(--good)"]] });
    const A = adj(UG);
    const alg = v.select([["bfs", "Breadth-first (queue)"], ["dfs", "Depth-first (stack)"]], "bfs", "");
    const start = v.select(UG.nodes.map(([n]) => [n, "start at " + n]), "A", "");
    v.button("Run ▶", run, "primary");
    function run() {
      const rec = recorder(), bfs = alg.value === "bfs", s = start.value;
      const seen = new Set([s]), order = [], nc = {}, ec = {}, from = {};
      const box = [s];
      const P = (cur) => [gPart(UG, { ...nc, ...Object.fromEntries(box.map((x) => [x, "acc"])), ...(cur ? { [cur]: "hl" } : {}) }, ec),
        { type: "rows", rowGap: 8, rows: [{ label: bfs ? "queue" : "stack", cells: box.length ? box.map((x) => ({ t: x })) : [{ t: "", cls: "empty" }] }, { label: "visited", cells: order.length ? order.map((x) => ({ t: x, cls: "good" })) : [{ t: "", cls: "empty" }] }] }];
      rec(`Start at ${s}. ${bfs ? "Put it in the queue." : "Push it on the stack."}`, P());
      while (box.length) {
        const n = bfs ? box.shift() : box.pop();
        if (!bfs && order.includes(n)) continue;
        order.push(n); nc[n] = "good";
        if (from[n]) ec[from[n] + n] = "good";
        rec(`${bfs ? "Dequeue" : "Pop"} ${n} and visit it.`, P(n));
        const nbrs = bfs ? A[n] : [...A[n]].reverse();
        const added = [];
        for (const m of nbrs) {
          if (bfs ? !seen.has(m) : !order.includes(m)) { seen.add(m); box.push(m); from[m] = from[m] && !bfs ? from[m] : n; if (!bfs) from[m] = n; added.push(m); }
        }
        if (added.length) rec(`${bfs ? "Enqueue" : "Push"} unvisited neighbours of ${n}: ${(bfs ? added : [...added].reverse()).join(", ")}.`, P(n));
      }
      rec(bfs ? `Done. BFS explores in rings: 1 edge away, then 2, … The green tree edges are shortest paths from ${s} (by number of edges).` : `Done. DFS goes as deep as possible before backtracking.`, P());
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Both visit every reachable vertex once: O(V + E). The difference is the order.", parts: [gPart(UG)] });
  });

  // ---------- Dijkstra on a weighted directed graph ----------
  const DG = {
    nodes: [["S", 0, 0.5], ["A", 0.3, 0.05], ["B", 0.3, 0.95], ["C", 0.65, 0.05], ["D", 0.65, 0.95], ["T", 1, 0.5]],
    edges: [["S", "A", 4], ["S", "B", 2], ["B", "A", 1], ["A", "C", 5], ["B", "C", 8], ["B", "D", 10], ["C", "D", 2], ["C", "T", 6], ["D", "T", 2]],
  };
  register("dijkstra", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["current", "var(--hl)"], ["finalized", "var(--good)"], ["edge being relaxed", "var(--hl)"]] });
    v.button("Run Dijkstra from S ▶", run, "primary");
    const fmt = (d) => (d === Infinity ? "∞" : d);
    function run() {
      const rec = recorder(), dist = {}, prev = {}, done = new Set();
      DG.nodes.forEach(([n]) => (dist[n] = Infinity)); dist.S = 0;
      const P = (cur, edge) => {
        const nc = {}, ec = {};
        done.forEach((n) => { nc[n] = "good"; if (prev[n]) ec[prev[n] + n] = "good"; });
        if (cur) nc[cur] = "hl"; if (edge) ec[edge] = "hl";
        const pq = DG.nodes.map(([n]) => n).filter((n) => !done.has(n) && dist[n] < Infinity).sort((a, b) => dist[a] - dist[b]);
        return [gPart(DG, nc, ec, Object.fromEntries(DG.nodes.map(([n]) => [n, "d=" + fmt(dist[n])])), { directed: true }),
          { type: "rows", rows: [{ label: "priority queue", cells: pq.length ? pq.map((n) => ({ t: `${n}:${dist[n]}` })) : [{ t: "", cls: "empty" }] }] }];
      };
      rec("Start: distance to S is 0, everything else ∞.", P());
      while (true) {
        let u = null;
        DG.nodes.forEach(([n]) => { if (!done.has(n) && dist[n] < Infinity && (u === null || dist[n] < dist[u])) u = n; });
        if (u === null) break;
        done.add(u);
        rec(`Take the closest unfinished vertex: ${u} (distance ${dist[u]}). Its distance is now final.`, P(u));
        DG.edges.filter(([a]) => a === u).forEach(([a, b, w]) => {
          if (done.has(b)) return;
          const nd = dist[u] + w;
          if (nd < dist[b]) { dist[b] = nd; prev[b] = u; rec(`Relax ${u}→${b}: ${dist[u]} + ${w} = ${nd} is shorter than before. Update ${b}.`, P(u, a + b)); }
          else rec(`Relax ${u}→${b}: ${dist[u]} + ${w} = ${nd} is not better than ${dist[b]}.`, P(u, a + b));
        });
      }
      const path = []; for (let n = "T"; n; n = prev[n]) path.unshift(n);
      const ec = {}; for (let k = 1; k < path.length; k++) ec[path[k - 1] + path[k]] = "good";
      rec(`Shortest path S→T: ${path.join(" → ")}, total ${dist.T}.`, gPart(DG, Object.fromEntries(path.map((n) => [n, "good"])), ec, Object.fromEntries(DG.nodes.map(([n]) => [n, "d=" + fmt(dist[n])])), { directed: true }));
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Edges have a direction and a weight (cost). Find the cheapest route from S to every vertex.", parts: [gPart(DG, {}, {}, {}, { directed: true })] });
  });

  // ---------- Bellman-Ford ----------
  register("bellmanford", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["edge being checked", "var(--hl)"], ["updated", "var(--good)"], ["negative cycle", "var(--bad)"]] });
    const base = () => ({
      nodes: [["S", 0, 0.5], ["A", 0.4, 0.04], ["B", 0.4, 0.96], ["C", 0.95, 0.04], ["D", 0.95, 0.96]],
      edges: [["S", "A", 6], ["S", "B", 7], ["A", "C", 5], ["A", "D", -4], ["B", "C", -3], ["B", "D", 9], ["C", "A", -2], ["D", "C", 7], ["D", "S", 2]],
    });
    let G = base();
    const neg = v.select([["no", "Normal"], ["yes", "With a negative cycle"]], "no", "Graph:");
    neg.addEventListener("change", () => { G = base(); if (neg.value === "yes") G.edges.find((e) => e[0] === "D" && e[1] === "S")[2] = -5; v.still({ msg: neg.value === "yes" ? "D→S is now −5. The loop S→A→D→S adds up to 6 − 4 − 5 = −3." : "Some edges are negative. Dijkstra can't handle that, but Bellman-Ford can.", parts: [gPart(G, {}, {}, {}, { directed: true })] }); });
    v.button("Run from S ▶", run, "primary");
    function run() {
      const rec = recorder(), dist = {}, names = G.nodes.map(([n]) => n);
      names.forEach((n) => (dist[n] = Infinity)); dist.S = 0;
      const subs = () => Object.fromEntries(names.map((n) => [n, "d=" + (dist[n] === Infinity ? "∞" : dist[n])]));
      rec(`Relax every edge, ${names.length - 1} times (V − 1). Start: S = 0.`, gPart(G, { S: "acc" }, {}, subs(), { directed: true }));
      for (let round = 1; round < names.length; round++) {
        let changed = false;
        for (const [a, b, w] of G.edges) {
          if (dist[a] === Infinity) continue;
          if (dist[a] + w < dist[b]) { dist[b] = dist[a] + w; changed = true; rec(`Round ${round}: ${a}→${b} (${w}). ${dist[a]} + ${w} = ${dist[b]} is better. Update ${b}.`, gPart(G, { [b]: "good" }, { [a + b]: "hl" }, subs(), { directed: true })); }
          else rec(`Round ${round}: ${a}→${b} (${w}). No improvement.`, gPart(G, {}, { [a + b]: "hl" }, subs(), { directed: true }));
        }
        if (!changed) { rec(`Nothing changed in round ${round}, so we can stop early.`, gPart(G, {}, {}, subs(), { directed: true })); break; }
      }
      const bad = G.edges.find(([a, b, w]) => dist[a] !== Infinity && dist[a] + w < dist[b]);
      if (bad) rec(`One more pass: ${bad[0]}→${bad[1]} can STILL improve. That means a negative cycle: you could loop forever and keep getting "cheaper". No shortest path exists.`, gPart(G, { [bad[0]]: "bad", [bad[1]]: "bad" }, { [bad[0] + bad[1]]: "bad" }, subs(), { directed: true }));
      else rec(`One more check pass finds no improvements, so there is no negative cycle. These distances are final.`, gPart(G, Object.fromEntries(names.map((n) => [n, "good"])), {}, subs(), { directed: true }));
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Some edges are negative. Dijkstra can't handle that, but Bellman-Ford can.", parts: [gPart(G, {}, {}, {}, { directed: true })] });
  });

  // ---------- Grid pathfinding (BFS / Dijkstra / A*) ----------
  register("pathfind", (el, { createViz, recorder }) => {
    const v = createViz(el, { speed: 8, legend: [["start", "var(--accent)"], ["goal", "var(--bad)"], ["wall", "#3b4552"], ["mud (costs 5)", "#a07a4a"], ["frontier", "var(--hl)"], ["explored", "color-mix(in srgb, var(--accent) 22%, var(--panel))"], ["path", "var(--good)"]] });
    const R = 13, C = 25, S = [6, 2], G = [6, 22];
    let walls = new Set(), mud = new Set();
    const key = (r, c) => r * C + c;
    const resetMap = () => {
      walls = new Set(); mud = new Set();
      for (let r = 1; r < 11; r++) walls.add(key(r, 8));
      for (let r = 3; r < 13; r++) walls.add(key(r, 16));
      for (let r = 0; r < 6; r++) for (let c = 11; c < 14; c++) mud.add(key(r, c));
    };
    resetMap();
    const alg = v.select([["bfs", "BFS"], ["dijkstra", "Dijkstra"], ["astar", "A*"]], "astar", "");
    const brush = v.select([["wall", "Click draws walls"], ["mud", "Click draws mud"]], "wall", "");
    v.button("Find path ▶", run, "primary");
    v.button("Clear", () => { walls.clear(); mud.clear(); still(); });
    v.button("Reset map", () => { resetMap(); still(); });
    const cells = (seen = new Set(), front = new Set(), path = new Set()) => {
      const g = [];
      for (let r = 0; r < R; r++) {
        const row = [];
        for (let c = 0; c < C; c++) {
          const k = key(r, c);
          row.push(r === S[0] && c === S[1] ? "start" : r === G[0] && c === G[1] ? "goal" : walls.has(k) ? "wall" : path.has(k) ? "path" : front.has(k) ? "front" : seen.has(k) ? "seen" : mud.has(k) ? "mud" : "open");
        }
        g.push(row);
      }
      return { type: "grid", cells: g, size: 22 };
    };
    const still = () => v.still({ msg: "Click or drag on the grid to draw. Then compare the three algorithms.", parts: [cells()] });
    function run() {
      const rec = recorder(), a = alg.value;
      const cost = (k) => (a === "bfs" ? 1 : mud.has(k) ? 5 : 1);
      const h = (r, c) => (a === "astar" ? Math.abs(r - G[0]) + Math.abs(c - G[1]) : 0);
      const dist = new Map([[key(...S), 0]]), prev = new Map(), seen = new Set();
      let open = [[h(...S), key(...S)]];
      let steps = 0, found = false;
      while (open.length) {
        open.sort((x, y) => x[0] - y[0]);
        const [, k] = open.shift();
        if (seen.has(k)) continue;
        seen.add(k); steps++;
        if (k === key(...G)) { found = true; break; }
        const r = Math.floor(k / C), c = k % C;
        for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
          const nk = key(nr, nc);
          if (walls.has(nk) || seen.has(nk)) continue;
          const nd = dist.get(k) + cost(nk);
          if (!dist.has(nk) || nd < dist.get(nk)) { dist.set(nk, nd); prev.set(nk, k); open.push([a === "bfs" ? steps * 1e-6 + nd : nd + h(nr, nc), nk]); }
        }
        if (steps % 3 === 0) rec(`Explored ${steps} cells…`, cells(seen, new Set(open.map((x) => x[1]))));
      }
      if (!found) { rec(`No path: the goal is walled off. Explored ${steps} cells.`, cells(seen)); return v.setFrames(rec.frames); }
      const path = new Set(); let len = 0; for (let k = key(...G); k !== undefined; k = prev.get(k)) { path.add(k); len++; }
      const pathCost = dist.get(key(...G));
      const name = { bfs: "BFS", dijkstra: "Dijkstra", astar: "A*" }[a];
      rec(`${name}: explored ${steps} cells. Path length ${len - 1} steps, cost ${pathCost}. ${a === "bfs" ? "BFS ignores mud costs, so its path may walk through mud." : a === "astar" ? "A* used a distance guess to explore far fewer cells than Dijkstra." : "Dijkstra finds the cheapest path, but explores in every direction."}`, cells(seen, new Set(), path));
      v.setFrames(rec.frames);
    }
    // drawing on the grid
    let drawing = null;
    const cellAt = (e) => { const t = e.target.closest("rect[data-r]"); return t ? [+t.dataset.r, +t.dataset.c] : null; };
    const paint = (rc) => {
      if (!rc) return;
      const [r, c] = rc, k = key(r, c);
      if ((r === S[0] && c === S[1]) || (r === G[0] && c === G[1])) return;
      const set = brush.value === "wall" ? walls : mud, other = brush.value === "wall" ? mud : walls;
      if (drawing === null) drawing = !set.has(k);
      other.delete(k);
      if (drawing) set.add(k); else set.delete(k);
      v.still({ msg: "Click or drag on the grid to draw. Then compare the three algorithms.", parts: [cells()] });
    };
    v.stage.addEventListener("pointerdown", (e) => { const rc = cellAt(e); if (!rc) return; v.finish(); drawing = null; paint(rc); e.preventDefault(); });
    v.stage.addEventListener("pointermove", (e) => { if (drawing !== null && e.buttons) paint(cellAt(e)); });
    window.addEventListener("pointerup", () => (drawing = null));
    still();
  });

  // ---------- Growth chart (Big-O) ----------
  const FNS = [
    ["O(1)", (n) => 1, "#1f9d68"], ["O(log n)", (n) => Math.log2(Math.max(1, n)), "#2aa3b8"], ["O(n)", (n) => n, "#3b6fe0"],
    ["O(n log n)", (n) => n * Math.log2(Math.max(1, n)), "#a259d9"], ["O(n²)", (n) => n * n, "#d98a00"], ["O(2ⁿ)", (n) => Math.pow(2, n), "#d64545"],
  ];
  register("growth", (el, { createViz }) => {
    const v = createViz(el);
    const size = v.select([["10", "n up to 10"], ["30", "n up to 30"], ["100", "n up to 100"], ["1000", "n up to 1,000"]], "30", "");
    const scale = v.select([["n2", "y-axis fits n²"], ["nlogn", "y-axis fits n log n"]], "n2", "");
    const N = v.input("n", "1000000", "number");
    v.button("How many steps?", draw, "primary");
    size.addEventListener("change", draw); scale.addEventListener("change", draw);
    function draw() {
      const xmax = +size.value, ymax = scale.value === "n2" ? xmax * xmax : xmax * Math.log2(xmax);
      const series = FNS.map(([name, f, color]) => {
        const pts = [];
        for (let k = 0; k <= 60; k++) { const x = (xmax * k) / 60; const y = f(x); pts.push([x, Math.min(y, ymax * 1.05)]); if (y > ymax * 1.05) break; }
        return { name, color, pts };
      });
      const n = Math.max(1, H.num(N) || 1);
      const fmt = (x) => (!isFinite(x) || x > 1e15 ? "astronomical" : x >= 1e9 ? (x / 1e9).toFixed(1) + " billion" : x >= 1e6 ? (x / 1e6).toFixed(1) + " million" : Math.round(x).toLocaleString());
      v.still({
        msg: `For n = ${n.toLocaleString()}: ${FNS.map(([nm, f]) => `<b>${nm}</b> ≈ ${fmt(f(n))}`).join(" · ")} steps.`,
        parts: [{ type: "chart", xmax, ymax, series, xlabel: "input size n" }],
      });
    }
    draw();
  });

  // ---------- Live benchmark ----------
  register("benchmark", (el, { createViz }) => {
    const v = createViz(el);
    v.button("Run benchmark in your browser ▶", run, "primary");
    const algs = {
      "Bubble sort": (a) => { const n = a.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1 - i; j++) if (a[j] > a[j + 1]) { const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; } },
      "Insertion sort": (a) => { for (let i = 1; i < a.length; i++) { const x = a[i]; let j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; } },
      "Merge sort": (a) => { const t = new Array(a.length); const ms = (lo, hi) => { if (hi - lo < 1) return; const m = (lo + hi) >> 1; ms(lo, m); ms(m + 1, hi); let i = lo, j = m + 1, k = lo; while (i <= m && j <= hi) t[k++] = a[i] <= a[j] ? a[i++] : a[j++]; while (i <= m) t[k++] = a[i++]; while (j <= hi) t[k++] = a[j++]; for (k = lo; k <= hi; k++) a[k] = t[k]; }; ms(0, a.length - 1); },
      "Built-in sort": (a) => { a.sort((x, y) => x - y); },
    };
    const colors = ["#d64545", "#d98a00", "#3b6fe0", "#1f9d68"];
    function run() {
      v.still({ msg: "Running… (this takes a second)", parts: [] });
      setTimeout(() => {
        const sizes = [0, 1000, 2000, 3000, 4000, 5000];
        const res = {};
        Object.entries(algs).forEach(([name, f]) => {
          res[name] = sizes.map((n) => {
            if (!n) return [0, 0];
            const runs = 3; let best = Infinity;
            for (let r = 0; r < runs; r++) { const a = Array.from({ length: n }, () => Math.random()); const t0 = performance.now(); f(a); best = Math.min(best, performance.now() - t0); }
            return [n, best];
          });
        });
        const ymax = Math.max(1, ...Object.values(res).flat().map((p) => p[1]));
        v.still({
          msg: `Each test sorts random numbers, best of 3 runs (milliseconds). At n = 5,000: ${Object.entries(res).map(([k, p]) => `${k} ${p[p.length - 1][1].toFixed(1)} ms`).join(", ")}. The O(n²) sorts curve upward; the O(n log n) ones stay near flat.`,
          parts: [{ type: "chart", xmax: 5000, ymax: Math.ceil(ymax), xlabel: "array size", series: Object.entries(res).map(([name, pts], k) => ({ name, color: colors[k], pts })) }],
        });
      }, 30);
    }
    v.still({ msg: "This runs real code in your browser and times it.", parts: [] });
  });

  // ---------- Shunting-yard + RPN evaluation ----------
  register("rpn", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["current token", "var(--hl)"], ["result", "var(--good)"]] });
    const inp = v.input("expression", "3 + 4 * (2 - 1) ^ 2", "text", "wide");
    v.button("Convert & evaluate ▶", run, "primary");
    const PREC = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
    function run() {
      const rec = recorder();
      const toks = inp.value.match(/\d+(\.\d+)?|[-+*/^()]/g) || [];
      if (!toks.length) return;
      const ops = [], out = [];
      const P = (i, label = "infix") => ({ type: "rows", rowGap: 12, rows: [
        { label, cells: toks.map((t, k) => ({ t, cls: k === i ? "hl" : k < i ? "dim" : "" })) },
        { label: "operator stack", cells: ops.length ? ops.map((t, k) => ({ t, top: k === ops.length - 1 ? "top" : "" })) : [{ t: "", cls: "empty" }] },
        { label: "output (RPN)", cells: out.length ? out.map((t) => ({ t, cls: "acc" })) : [{ t: "", cls: "empty" }] },
      ] });
      rec("Shunting-yard: numbers go straight to the output, operators wait on a stack.", P(-1));
      try {
        toks.forEach((t, i) => {
          if (/\d/.test(t)) { out.push(t); rec(`${t} is a number: send it to the output.`, P(i)); }
          else if (t === "(") { ops.push(t); rec(`"(" goes on the stack.`, P(i)); }
          else if (t === ")") {
            while (ops.length && ops[ops.length - 1] !== "(") { out.push(ops.pop()); rec(`")": pop operators to the output until "(".`, P(i)); }
            if (!ops.length) throw new Error("Mismatched parentheses");
            ops.pop(); rec(`Throw away the matching "(".`, P(i));
          } else {
            while (ops.length && ops[ops.length - 1] !== "(" && (PREC[ops[ops.length - 1]] > PREC[t] || (PREC[ops[ops.length - 1]] === PREC[t] && t !== "^"))) {
              out.push(ops.pop()); rec(`"${out[out.length - 1]}" on top has ${PREC[out[out.length - 1]] > PREC[t] ? "higher" : "equal"} precedence than "${t}", so it goes to the output first.`, P(i));
            }
            ops.push(t); rec(`Push "${t}".`, P(i));
          }
        });
        while (ops.length) { const o = ops.pop(); if (o === "(") throw new Error("Mismatched parentheses"); out.push(o); rec(`End of input: pop "${o}" to the output.`, P(toks.length)); }
        rec(`RPN: <b>${out.join(" ")}</b>. No parentheses needed! Now evaluate it with a stack.`, P(toks.length));
        const st = [];
        const E = (i) => ({ type: "rows", rowGap: 12, rows: [
          { label: "RPN", cells: out.map((t, k) => ({ t, cls: k === i ? "hl" : k < i ? "dim" : "" })) },
          { label: "value stack", cells: st.length ? st.map((x, k) => ({ t: +x.toFixed(4), top: k === st.length - 1 ? "top" : "", cls: i >= out.length ? "good" : "" })) : [{ t: "", cls: "empty" }] },
        ] });
        out.forEach((t, i) => {
          if (/\d/.test(t)) { st.push(+t); rec(`Push ${t}.`, E(i)); }
          else {
            if (st.length < 2) throw new Error("Not enough operands");
            const b = st.pop(), a = st.pop();
            const r = t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : t === "/" ? a / b : Math.pow(a, b);
            st.push(r); rec(`"${t}": pop ${+b.toFixed(4)} and ${+a.toFixed(4)}, push ${+a.toFixed(4)} ${t} ${+b.toFixed(4)} = ${+r.toFixed(4)}.`, E(i));
          }
        });
        rec(`Result: <b>${+st[0].toFixed(6)}</b>`, E(out.length));
      } catch (e) { rec(`Error: ${e.message}. Check the expression.`, P(-1)); }
      v.setFrames(rec.frames);
    }
    run();
  });

  // ---------- Value vs reference types ----------
  register("valueref", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["just changed", "var(--hl)"], ["reference (arrow to heap)", "var(--accent)"]] });
    v.button("Step through ▶", run, "primary");
    const CODE = ["int a = 5;", "int b = a;", "b = 10;", "Point p = new Point(1, 2);", "Point q = p;", "q.x = 99;", "q = new Point(7, 7);"];
    function run() {
      const rec = recorder(), stack = [], heap = [];
      const P = (line, hl) => [
        { type: "rows", title: "Code", rowGap: 2, rows: CODE.map((c, k) => ({ cells: [{ t: c, cls: k === line ? "hl" : k < line ? "" : "dim" }] })), cellW: 220 },
        { type: "rows", title: "Stack (variables)", rowGap: 4, rows: stack.length ? stack.map(([n, x, ref]) => ({ label: n, cells: [{ t: ref ? "→ " + x : x, cls: hl === n ? "hl" : ref ? "acc" : "" }] })) : [{ cells: [{ t: "(empty)", cls: "empty" }] }], cellW: 110 },
        { type: "rows", title: "Heap (objects)", rowGap: 4, rows: heap.length ? heap.map(([id, x, y]) => ({ label: id, cells: [{ t: `Point x=${x} y=${y}`, cls: hl === id ? "hl" : "" }] })) : [{ cells: [{ t: "(empty)", cls: "empty" }] }], cellW: 150 },
      ];
      rec("Value types (int, double, bool, C# struct) hold the data itself. Reference types (classes, arrays, String) hold an arrow to an object.", P(-1));
      stack.push(["a", 5]); rec("<b>a</b> holds the value 5 directly.", P(0, "a"));
      stack.push(["b", 5]); rec("<b>b = a</b> copies the value. a and b are separate.", P(1, "b"));
      stack[1][1] = 10; rec("Changing b does not change a.", P(2, "b"));
      heap.push(["#1", 1, 2]); stack.push(["p", "#1", true]); rec("<b>new</b> makes an object on the heap. p holds a reference (an arrow) to it.", P(3, "p"));
      stack.push(["q", "#1", true]); rec("<b>q = p</b> copies the <i>arrow</i>, not the object. Both point at #1.", P(4, "q"));
      heap[0][1] = 99; rec("Changing q.x changes the one shared object, so <b>p.x is 99 too</b>!", P(5, "#1"));
      heap.push(["#2", 7, 7]); stack[3][1] = "#2"; rec("Giving q a new object moves only q's arrow. p still points at #1.", P(6, "q"));
      v.setFrames(rec.frames);
    }
    run();
  });
})();
