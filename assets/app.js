/* Site shell: navigation, routing, lesson pages, code tabs. */
(function () {
  const TREE = window.CURRICULUM || [];
  const CODE = window.CODE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- Flatten curriculum into an ordered page list ----------
  const pages = [];       // every page in reading order
  const byId = {};
  TREE.forEach((top) => {
    top.parent = null;
    pages.push(top); byId[top.id] = top;
    (top.children || []).forEach((c) => {
      c.parent = top;
      pages.push(c); byId[c.id] = c;
    });
  });
  pages.forEach((p, i) => { p.index = i; });

  // ---------- Language preference ----------
  let lang = localStorage.getItem("dsa-lang") || "java";
  const langSel = $("#lang-select");
  langSel.value = lang;
  langSel.addEventListener("change", () => {
    lang = langSel.value;
    localStorage.setItem("dsa-lang", lang);
    document.querySelectorAll(".code-card").forEach((card) => card.__setLang && card.__setLang(lang));
  });

  // ---------- Sidebar ----------
  const navTree = $("#nav-tree");
  function buildNav(filter = "") {
    const f = filter.trim().toLowerCase();
    const match = (p) => !f || p.title.toLowerCase().includes(f) || (p.summary || "").toLowerCase().includes(f);
    const frag = document.createDocumentFragment();
    TREE.forEach((top) => {
      const kids = (top.children || []).filter(match);
      if (!match(top) && !kids.length) return;
      const g = document.createElement("div");
      g.className = "nav-group";
      const a = link(top, "nav-link section");
      g.appendChild(a);
      if (top.children && top.children.length) {
        const box = document.createElement("div");
        box.className = "nav-children";
        (f ? kids : top.children).forEach((c) => box.appendChild(link(c, "nav-link")));
        g.appendChild(box);
      }
      frag.appendChild(g);
    });
    navTree.replaceChildren(frag);
    markActive();
  }
  function link(p, cls) {
    const a = document.createElement("a");
    a.className = cls;
    a.href = "#/" + p.id;
    a.dataset.id = p.id;
    a.textContent = p.title;
    if (p.viz) { const d = document.createElement("span"); d.className = "nav-dot"; d.title = "Has a visualizer"; a.appendChild(d); }
    return a;
  }
  function markActive() {
    const id = currentId();
    navTree.querySelectorAll(".nav-link").forEach((a) => a.classList.toggle("active", a.dataset.id === id));
    const act = navTree.querySelector(".nav-link.active");
    if (act) act.scrollIntoView({ block: "nearest" });
  }
  $("#nav-search").addEventListener("input", (e) => buildNav(e.target.value));

  // Mobile menu
  const sidebar = $("#sidebar"), scrim = $("#scrim"), menuBtn = $("#menu-btn");
  function setMenu(open) {
    sidebar.classList.toggle("open", open);
    scrim.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
  }
  menuBtn.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
  scrim.addEventListener("click", () => setMenu(false));

  // ---------- Syntax highlighting (Java + C#) ----------
  const KW = new Set(("abstract as base bool boolean break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extends extern false final finally fixed float for foreach get goto if implements implicit import in int interface internal is lock long namespace new null object operator out override package params private protected public readonly record ref return sbyte sealed set short sizeof static string struct super switch synchronized this throw throws true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile where while yield instanceof transient assert nameof init required").split(" "));
  function highlight(src) {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+')|(@[A-Za-z_]\w*|\[[A-Z]\w*\])|\b(\d+(?:\.\d+)?[dfLmMu]?)\b|\b([A-Za-z_]\w*)\b/g;
    let out = "", last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = m[0];
      if (m[1]) out += `<span class="tk-c">${esc(t)}</span>`;
      else if (m[2]) out += `<span class="tk-s">${esc(t)}</span>`;
      else if (m[3]) out += `<span class="tk-a">${esc(t)}</span>`;
      else if (m[4]) out += `<span class="tk-n">${esc(t)}</span>`;
      else if (KW.has(t)) out += `<span class="tk-k">${t}</span>`;
      else if (/^[A-Z]/.test(t)) out += `<span class="tk-t">${t}</span>`;
      else out += t;
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function codeCard(key) {
    const code = CODE[key];
    if (!code) return null;
    const card = document.createElement("div");
    card.className = "card code-card";
    card.innerHTML = `
      <div class="code-head" role="tablist">
        <button class="tab" role="tab" data-l="java">Java</button>
        <button class="tab" role="tab" data-l="cs">C#</button>
        <span class="code-file"></span>
        <button class="copy-btn" type="button">Copy</button>
      </div>
      <pre class="code"><code></code></pre>`;
    const pre = card.querySelector("code"), file = card.querySelector(".code-file");
    let cur = lang;
    card.__setLang = (l) => {
      cur = l;
      card.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", t.dataset.l === l));
      pre.innerHTML = highlight(code[l] || "// Not available");
      file.textContent = key + (l === "java" ? ".java" : ".cs");
    };
    card.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
      lang = t.dataset.l; langSel.value = lang; localStorage.setItem("dsa-lang", lang);
      document.querySelectorAll(".code-card").forEach((c) => c.__setLang(lang));
    }));
    card.querySelector(".copy-btn").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(code[cur]); e.target.textContent = "Copied!"; }
      catch { e.target.textContent = "Select & copy"; }
      setTimeout(() => (e.target.textContent = "Copy"), 1400);
    });
    card.__setLang(lang);
    return card;
  }

  // ---------- Complexity table ----------
  function oClass(s) {
    const t = s.replace(/\s/g, "");
    if (/^O\((1|logn|α\(n\)|k|m|L)\)$/i.test(t) || /amortized/i.test(s) && /O\(1\)/.test(t)) return "g";
    if (/n²|n\^2|n\*\*2|2\^n|n!|V·E|VE\)|n\^1\.5|n\^\(3\/2\)/i.test(t)) return "r";
    if (/^O\(/.test(t)) return "y";
    return "";
  }
  function cxTable(cx) {
    const head = cx.head || ["Operation", "Time"];
    const rows = cx.rows.map((r) => "<tr>" + r.map((c, i) => {
      if (i === 0) return `<td>${c}</td>`;
      const k = oClass(c);
      return `<td>${k ? `<span class="o ${k}">${esc(c)}</span>` : c}</td>`;
    }).join("") + "</tr>").join("");
    return `<table class="cx"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  // ---------- Pages ----------
  const main = $("#main");
  function currentId() { return (location.hash.replace(/^#\/?/, "") || "home").split("?")[0]; }

  function render() {
    const id = currentId();
    const p = byId[id];
    if (window.VIZ && window.VIZ.stopAll) window.VIZ.stopAll();
    const page = document.createElement("article");
    page.className = "page";
    if (!p) {
      page.innerHTML = `<h1>Page not found</h1><p><a href="#/home">Go to the home page</a></p>`;
    } else if (p.id === "home") {
      renderHome(page, p);
    } else {
      renderLesson(page, p);
    }
    main.replaceChildren(page);
    document.title = (p ? p.title + " · " : "") + "DSA Visualized";
    markActive();
    setMenu(false);
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  function renderHome(page, p) {
    const lessonCount = pages.filter((x) => x.code).length;
    const vizCount = pages.filter((x) => x.viz).length;
    page.innerHTML = `
      <section class="hero">
        <h1>${p.title}</h1>
        <p class="lead">${p.summary}</p>
      </section>
      <div class="body">${p.body || ""}</div>
      <p class="muted" style="color:var(--muted)">${lessonCount} lessons with code · ${vizCount} interactive visualizers · Java &amp; C#</p>
      <div class="grid">${TREE.filter((t) => t.id !== "home").map((t) => `
        <a class="card tile" href="#/${t.id}">
          <h3>${t.title}</h3><p>${t.summary || ""}</p>
          ${t.children && t.children.length ? `<span class="count">${t.children.length} lessons</span>` : ""}
        </a>`).join("")}</div>`;
  }

  function renderLesson(page, p) {
    const crumbs = p.parent
      ? `<div class="crumbs"><a href="#/home">Home</a> › <a href="#/${p.parent.id}">${p.parent.title}</a></div>`
      : `<div class="crumbs"><a href="#/home">Home</a></div>`;
    page.innerHTML = `${crumbs}<h1>${p.title}</h1>${p.summary ? `<p class="lead">${p.summary}</p>` : ""}`;

    if (p.viz && window.VIZ) {
      const v = document.createElement("section");
      v.className = "card viz";
      v.setAttribute("aria-label", "Visualizer");
      page.appendChild(v);
      try { window.VIZ.mount(p.viz, v); }
      catch (err) { v.innerHTML = `<p style="padding:16px">The visualizer failed to load.</p>`; console.error(err); }
    }

    const body = document.createElement("div");
    body.className = "body";
    body.innerHTML = p.body || "";
    page.appendChild(body);

    if (p.cx) {
      const h = document.createElement("div");
      h.innerHTML = `<h2>Complexity</h2>${cxTable(p.cx)}${p.cxNote ? `<p style="color:var(--muted);font-size:14px">${p.cxNote}</p>` : ""}`;
      page.appendChild(h);
    }

    if (p.code) {
      const h = document.createElement("h2");
      h.textContent = "Code";
      page.appendChild(h);
      if (p.codeNote) { const n = document.createElement("p"); n.innerHTML = p.codeNote; page.appendChild(n); }
      const card = codeCard(p.code);
      if (card) page.appendChild(card);
      const tip = document.createElement("p");
      tip.style.cssText = "color:var(--muted);font-size:13.5px";
      tip.textContent = "Each file runs on its own: it includes a small demo in main that prints what the code does.";
      page.appendChild(tip);
    }

    if (p.children && p.children.length) {
      const h = document.createElement("div");
      h.innerHTML = `<h2>Lessons in this section</h2><div class="grid">${p.children.map((c) => `
        <a class="card tile" href="#/${c.id}"><h3>${c.title}</h3><p>${c.summary || ""}</p></a>`).join("")}</div>`;
      page.appendChild(h);
    }

    const prev = pages[p.index - 1], next = pages[p.index + 1];
    const pager = document.createElement("nav");
    pager.className = "pager";
    pager.innerHTML =
      (prev ? `<a class="card" href="#/${prev.id}"><small>← Previous</small>${prev.title}</a>` : "<span></span>") +
      (next ? `<a class="card next" href="#/${next.id}"><small>Next →</small>${next.title}</a>` : "<span></span>");
    page.appendChild(pager);
  }

  window.addEventListener("hashchange", render);
  buildNav();
  render();
})();
