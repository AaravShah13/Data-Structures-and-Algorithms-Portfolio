/* Visualizers: trees and recursion */
(function () {
  const { register, H } = window.VIZ;
  const LEG = [["visiting", "var(--hl)"], ["new / found", "var(--good)"], ["rotating / removing", "var(--bad)"]];

  // ---------- Binary tree with parent pointers (BST / AVL / Red-Black share this) ----------
  class BT {
    constructor() { this.root = null; }
    node(k) { return { k, l: null, r: null, p: null, h: 1, c: "R" }; }
    height(n) { return n ? n.h : 0; }
    fix(n) { n.h = 1 + Math.max(this.height(n.l), this.height(n.r)); }
    bal(n) { return this.height(n.l) - this.height(n.r); }
    replace(parent, oldC, newC) {
      if (!parent) this.root = newC; else if (parent.l === oldC) parent.l = newC; else parent.r = newC;
      if (newC) newC.p = parent;
    }
    rotL(x) { const y = x.r; x.r = y.l; if (y.l) y.l.p = x; this.replace(x.p, x, y); y.l = x; x.p = y; this.fix(x); this.fix(y); return y; }
    rotR(x) { const y = x.l; x.l = y.r; if (y.r) y.r.p = x; this.replace(x.p, x, y); y.r = x; x.p = y; this.fix(x); this.fix(y); return y; }
    min(n) { while (n && n.l) n = n.l; return n; }
    // walk down recording the path; returns {node, parent}
    *walk(k) { let n = this.root; while (n) { yield n; if (k === n.k) return; n = k < n.k ? n.l : n.r; } }
    inorder(n = this.root, out = []) { if (n) { this.inorder(n.l, out); out.push(n.k); this.inorder(n.r, out); } return out; }
    view(hl = {}, opts = {}) {
      const go = (n) => n ? {
        t: n.k, cls: hl[n.k] || (opts.rb ? (n.c === "R" ? "red" : "black") : ""),
        sub: opts.bf ? `bf ${this.bal(n)}` : opts.h ? `h${n.h}` : null,
        ch: n.l || n.r ? [go(n.l), go(n.r)] : [],
      } : null;
      return { type: "tree", binary: true, root: go(this.root), empty: "(empty tree)" };
    }
  }

  function bstInsert(T, k, rec, view) {
    if (!T.root) { T.root = T.node(k); rec(`The tree is empty, so ${k} becomes the root.`, view({ [k]: "good" })); return T.root; }
    let n = T.root, parent = null;
    while (n) {
      rec(`${k} ${k < n.k ? "<" : k > n.k ? ">" : "="} ${n.k}: ${k < n.k ? "go left" : k > n.k ? "go right" : "already in the tree"}.`, view({ [n.k]: "hl" }));
      if (k === n.k) return null;
      parent = n; n = k < n.k ? n.l : n.r;
    }
    const m = T.node(k); m.p = parent;
    if (k < parent.k) parent.l = m; else parent.r = m;
    for (let a = parent; a; a = a.p) T.fix(a);
    rec(`Empty spot found: attach ${k} as the ${k < parent.k ? "left" : "right"} child of ${parent.k}.`, view({ [k]: "good" }));
    return m;
  }
  // BST delete; returns the node where rebalancing should start
  function bstDelete(T, k, rec, view) {
    let n = T.root;
    while (n && n.k !== k) { rec(`Looking for ${k}: at ${n.k}, go ${k < n.k ? "left" : "right"}.`, view({ [n.k]: "hl" })); n = k < n.k ? n.l : n.r; }
    if (!n) { rec(`${k} is not in the tree.`, view()); return { missing: true }; }
    rec(`Found ${k}.`, view({ [k]: "bad" }));
    if (n.l && n.r) {
      const s = T.min(n.r);
      rec(`${k} has two children. Replace it with its in-order successor: the smallest value in its right subtree, ${s.k}.`, view({ [k]: "bad", [s.k]: "hl" }));
      n.k = s.k; n = s;
    }
    const child = n.l || n.r, start = n.p;
    T.replace(n.p, n, child);
    for (let a = start; a; a = a.p) T.fix(a);
    rec(child ? `Splice the node out: its only child takes its place.` : `It's a leaf now, so just remove it.`, view());
    return { start };
  }
  function avlRebalance(T, from, rec, view) {
    for (let n = from; n; ) {
      T.fix(n);
      const b = T.bal(n);
      if (b > 1 || b < -1) {
        const heavy = b > 1 ? n.l : n.r, hb = T.bal(heavy);
        let kind;
        if (b > 1 && hb >= 0) kind = "LL";
        else if (b < -1 && hb <= 0) kind = "RR";
        else kind = b > 1 ? "LR" : "RL";
        rec(`Node ${n.k} has balance ${b} (more than 1 off). This is a <b>${kind}</b> case.`, view({ [n.k]: "bad" }));
        if (kind === "LR") { T.rotL(n.l); rec(`First rotate ${heavy.k} left…`, view({ [n.k]: "bad" })); }
        if (kind === "RL") { T.rotR(n.r); rec(`First rotate ${heavy.k} right…`, view({ [n.k]: "bad" })); }
        const top = kind[0] === "L" ? T.rotR(n) : T.rotL(n);
        rec(`…then rotate ${n.k} ${kind[0] === "L" ? "right" : "left"}. ${top.k} moves up, and the subtree is balanced again.`, view({ [top.k]: "good" }));
        n = top.p;
      } else n = n.p;
    }
  }

  // ---------- BST ----------
  function treeViz({ avl = false, set = false } = {}) {
    return (el, { createViz, recorder }) => {
      const v = createViz(el, { legend: LEG });
      const T = new BT();
      const view = (hl) => [T.view(hl, { bf: avl && !set }), ...(set ? [{ type: "text", text: "In order: { " + T.inorder().join(", ") + " }" }] : [])];
      const val = v.input("value", "", "number");
      const quiet = recorder();
      const start = set ? [20, 10, 30, 5, 15, 25, 40] : avl ? [10, 20, 30] : [50, 30, 70, 20, 40, 60, 80];
      start.forEach((k) => { const m = bstInsert(T, k, quiet, () => null); if (avl && m) avlRebalance(T, m.p, quiet, () => null); });
      v.button(set ? "Add" : "Insert", () => op("insert"), "primary");
      v.button(set ? "Contains" : "Search", () => op("search"));
      v.button("Remove", () => op("delete"));
      if (set) {
        v.sep();
        var lo = v.input("from", "12", "number"), hi = v.input("to", "30", "number");
        v.button("Range", range);
      }
      v.button("Random tree", () => { T.root = null; const s = new Set(); while (s.size < 9) s.add(1 + Math.floor(Math.random() * 99)); s.forEach((k) => { const m = bstInsert(T, k, quiet, () => null); if (avl && m) avlRebalance(T, m.p, quiet, () => null); }); v.still({ msg: "A new random tree.", parts: view() }); });
      function op(o) {
        const k = H.num(val), rec = recorder();
        if (k === null) return v.still({ msg: "Type a number first.", parts: view() });
        if (o === "insert") {
          const m = bstInsert(T, k, rec, view);
          if (m === null && set) rec(`${k} is already in the set. Sets ignore duplicates.`, view({ [k]: "hl" }));
          if (m && avl) { avlRebalance(T, m.p, rec, view); rec(`Insert finished. Every node's balance is −1, 0 or +1.`, view({ [k]: "good" })); }
        } else if (o === "search") {
          let found = false;
          for (const n of T.walk(k)) { if (n.k === k) { found = true; rec(`Found ${k}!`, view({ [k]: "good" })); } else rec(`${k} ${k < n.k ? "<" : ">"} ${n.k}: go ${k < n.k ? "left" : "right"}.`, view({ [n.k]: "hl" })); }
          if (!found) rec(`Fell off the tree: ${k} is not here.`, view());
        } else {
          const r = bstDelete(T, k, rec, view);
          if (avl && !r.missing) { avlRebalance(T, r.start, rec, view); rec("Removed and rebalanced.", view()); }
        }
        v.setFrames(rec.frames);
      }
      function range() {
        const a = H.num(lo), b = H.num(hi), rec = recorder(), hl = {}, out = [];
        if (a === null || b === null || a > b) return v.still({ msg: "Enter a range where from ≤ to.", parts: view() });
        const go = (n) => {
          if (!n) return;
          if (a < n.k) go(n.l);
          if (n.k >= a && n.k <= b) { out.push(n.k); hl[n.k] = "good"; rec(`${n.k} is in [${a}, ${b}]. Results: ${out.join(", ")}`, view(hl)); }
          else { hl[n.k] = "hl"; rec(`${n.k} is outside [${a}, ${b}]. ${n.k < a ? "Skip its left subtree" : "Skip its right subtree"}.`, view(hl)); }
          if (b > n.k) go(n.r);
        };
        rec(`Find everything between ${a} and ${b}. Skip whole subtrees that are out of range.`, view());
        go(T.root);
        rec(`Range [${a}, ${b}] = { ${out.join(", ")} }. Sorted for free, because it's an in-order walk.`, view(hl));
        v.setFrames(rec.frames);
      }
      v.still({ msg: avl ? "Insert 40 and 50 to watch the tree rotate to stay balanced. Each node shows its balance factor (bf)." : set ? "A sorted set: no duplicates, and items always come out in order. Backed by a balanced tree." : "Smaller values go left, bigger values go right.", parts: view() });
    };
  }
  register("bst", treeViz());
  register("avl", treeViz({ avl: true }));
  register("sortedset", treeViz({ avl: true, set: true }));

  // ---------- Tree traversals ----------
  register("traversal", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["visiting now", "var(--hl)"], ["already output", "var(--good)"]] });
    const T = new BT();
    const quiet = recorder();
    const build = (keys) => { T.root = null; keys.forEach((k) => bstInsert(T, k, quiet, () => null)); };
    build([40, 20, 60, 10, 30, 50, 70, 25]);
    const kind = v.select([["pre", "Pre-order (node, left, right)"], ["in", "In-order (left, node, right)"], ["post", "Post-order (left, right, node)"], ["level", "Level-order (breadth first)"]], "in", "");
    v.button("Traverse ▶", run, "primary");
    v.button("Random tree", () => { const s = new Set(); while (s.size < 9) s.add(1 + Math.floor(Math.random() * 99)); build([...s]); v.still({ msg: "New tree.", parts: [T.view()] }); });
    function run() {
      const rec = recorder(), out = [], hl = {};
      const show = (n, msg) => rec(msg, T.view({ ...hl, ...(n ? { [n.k]: "hl" } : {}) }), { type: "text", text: "Output: " + (out.join(" → ") || "—") });
      const visit = (n) => { out.push(n.k); hl[n.k] = "good"; show(n, `Visit ${n.k}: output it.`); };
      const k = kind.value;
      const go = (n) => {
        if (!n) return;
        if (k === "pre") visit(n);
        if (n.l) { show(n, `At ${n.k}: go left first.`); go(n.l); }
        if (k === "in") visit(n);
        if (n.r) { show(n, `At ${n.k}: now go right.`); go(n.r); }
        if (k === "post") visit(n);
      };
      if (k === "level") {
        const q = [T.root];
        while (q.length) { const n = q.shift(); visit(n); if (n.l) q.push(n.l); if (n.r) q.push(n.r); rec(`Queue: [${q.map((x) => x.k).join(", ")}]`, T.view(hl), { type: "text", text: "Output: " + out.join(" → ") }); }
      } else go(T.root);
      show(null, k === "in" ? "Done. In-order on a BST gives sorted order!" : "Done.");
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Pick an order and press Traverse.", parts: [T.view()] });
  });

  // ---------- Binary heap ----------
  register("heap", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["comparing", "var(--hl)"], ["swapping", "var(--bad)"], ["new / settled", "var(--good)"]] });
    let a = [4, 9, 7, 15, 12, 10];
    const val = v.input("value", "3", "number");
    v.button("Insert", () => op("insert"), "primary");
    v.button("Remove min", () => op("pop"));
    v.button("Heapify random", () => op("heapify"));
    const tree = (i, hl) => (i < a.length ? { t: a[i], cls: hl[i] || "", ch: 2 * i + 1 < a.length ? [tree(2 * i + 1, hl), 2 * i + 2 < a.length ? tree(2 * i + 2, hl) : null] : [] } : null);
    const P = (hl = {}) => [{ type: "tree", binary: true, root: tree(0, hl), empty: "(empty heap)" }, { type: "rows", rows: [{ label: "array", cells: a.map((x, k) => ({ t: x, sub: k, cls: hl[k] || "" })) }] }];
    const up = (i, rec) => {
      while (i > 0) {
        const p = (i - 1) >> 1;
        rec(`Compare ${a[i]} with its parent ${a[p]} (index (i−1)/2 = ${p}).`, P({ [i]: "hl", [p]: "hl" }));
        if (a[p] <= a[i]) { rec(`Parent is smaller, so the heap property holds. Stop.`, P({ [i]: "good" })); return; }
        [a[p], a[i]] = [a[i], a[p]]; rec(`Smaller than its parent, so swap up.`, P({ [i]: "bad", [p]: "bad" })); i = p;
      }
      rec(`Reached the root.`, P({ 0: "good" }));
    };
    const down = (i, rec) => {
      while (true) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l] < a[m]) m = l;
        if (r < a.length && a[r] < a[m]) m = r;
        if (l < a.length) rec(`Children of ${a[i]}: ${a[l]}${r < a.length ? " and " + a[r] : ""}. Smallest of the three: ${a[m]}.`, P({ [i]: "hl", [l]: "hl", ...(r < a.length ? { [r]: "hl" } : {}) }));
        if (m === i) return;
        [a[m], a[i]] = [a[i], a[m]]; rec(`Swap down.`, P({ [i]: "bad", [m]: "bad" })); i = m;
      }
    };
    function op(o) {
      const rec = recorder();
      if (o === "insert") { const x = H.num(val); if (x === null) return; a.push(x); rec(`Add ${x} at the end of the array (the next free spot in the bottom row).`, P({ [a.length - 1]: "good" })); up(a.length - 1, rec); }
      else if (o === "pop") {
        if (!a.length) { rec("The heap is empty.", P()); return v.setFrames(rec.frames); }
        rec(`The minimum is always at the root: ${a[0]}.`, P({ 0: "bad" }));
        const last = a.pop();
        if (a.length) { a[0] = last; rec(`Move the last item (${last}) to the root.`, P({ 0: "hl" })); down(0, rec); }
        rec(`Removed. O(log n): we only walked one path.`, P());
      } else {
        a = H.rand(9, 1, 50);
        rec(`Start with an unsorted array.`, P());
        for (let i = (a.length >> 1) - 1; i >= 0; i--) { rec(`Sift down index ${i}.`, P({ [i]: "hl" })); down(i, rec); }
        rec(`Heap built in O(n), faster than inserting one by one.`, P());
      }
      v.setFrames(rec.frames);
    }
    v.still({ msg: "A min-heap: every parent ≤ its children. It is stored as an array: children of i are 2i+1 and 2i+2.", parts: P() });
  });

  // ---------- Red-black tree ----------
  register("rbtree", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["red node", "#d64545"], ["black node", "#2b2f36"], ["working on", "var(--hl)"]] });
    const T = new BT();
    const view = (hl) => T.view(hl, { rb: true });
    const val = v.input("value", "", "number");
    v.button("Insert", () => { const k = H.num(val); if (k !== null) { const rec = recorder(); insert(k, rec); v.setFrames(rec.frames); } }, "primary");
    v.button("Search", search);
    v.button("Insert 1…10", () => { T.root = null; const rec = recorder(); for (let k = 1; k <= 10; k++) insert(k, rec); v.setFrames(rec.frames); });
    v.button("Clear", () => { T.root = null; v.still({ msg: "Empty.", parts: [view()] }); });
    function insert(k, rec) {
      const z = bstInsert(T, k, rec, view);
      if (!z) return;
      z.c = "R";
      rec(`New nodes are always red.`, view());
      let n = z;
      while (n.p && n.p.c === "R") {
        const p = n.p, g = p.p, u = g.l === p ? g.r : g.l;
        if (u && u.c === "R") {
          rec(`${n.k} and its parent ${p.k} are both red. Uncle ${u.k} is red too, so recolor.`, view({ [n.k]: "hl" }));
          p.c = "B"; u.c = "B"; g.c = "R"; n = g;
          rec(`Parent and uncle become black, grandparent ${g.k} becomes red. Check again from ${g.k}.`, view());
        } else {
          rec(`Red ${n.k} under red ${p.k}, and the uncle is black. Rotate.`, view({ [n.k]: "hl" }));
          if (p === g.l) {
            if (n === p.r) { T.rotL(p); n = p; rec(`Zig-zag: rotate ${p.k} left first.`, view()); }
            n.p.c = "B"; g.c = "R"; T.rotR(g);
          } else {
            if (n === p.l) { T.rotR(p); n = p; rec(`Zig-zag: rotate ${p.k} right first.`, view()); }
            n.p.c = "B"; g.c = "R"; T.rotL(g);
          }
          rec(`Rotate the grandparent and swap colors. Fixed!`, view());
          break;
        }
      }
      if (T.root.c === "R") { T.root.c = "B"; rec(`The root is always black.`, view()); }
      rec(`Inserted ${k}. No red node has a red child, and every path has the same number of black nodes.`, view());
    }
    function search() {
      const k = H.num(val), rec = recorder();
      if (k === null) return;
      let found = false;
      for (const n of T.walk(k)) { if (n.k === k) { found = true; rec(`Found ${k}.`, view({ [k]: "good" })); } else rec(`At ${n.k}: go ${k < n.k ? "left" : "right"}.`, view({ [n.k]: "hl" })); }
      if (!found) rec(`${k} is not in the tree.`, view());
      v.setFrames(rec.frames);
    }
    const quiet = recorder();
    [10, 20, 30, 15, 25].forEach((k) => insert(k, quiet));
    v.still({ msg: "Try \"Insert 1…10\". A plain BST would become a straight line, but a red-black tree stays bushy.", parts: [view()] });
  });

  // ---------- B-tree (min degree 2: a 2-3-4 tree) ----------
  register("btree", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["visiting", "var(--hl)"], ["splitting", "var(--bad)"], ["inserted", "var(--good)"]] });
    const MAX = 3; // keys per node
    let root = { keys: [], ch: [] };
    const view = (hl = new Map()) => {
      const go = (n) => ({ t: n.keys.join(" | ") || "∅", cls: hl.get(n) || "", ch: n.ch.map(go) });
      return { type: "tree", root: go(root), box: true, spread: 18 };
    };
    const val = v.input("value", "", "number");
    v.button("Insert", () => { const k = H.num(val); if (k !== null) { const rec = recorder(); insert(k, rec); v.setFrames(rec.frames); } }, "primary");
    v.button("Search", search);
    v.button("Insert 1…12", () => { root = { keys: [], ch: [] }; const rec = recorder(); for (let k = 1; k <= 12; k++) insert(k, rec); v.setFrames(rec.frames); });
    function split(parent, i, rec) {
      const full = parent.ch[i], midKey = full.keys[1];
      const left = { keys: [full.keys[0]], ch: full.ch.slice(0, 2) }, right = { keys: [full.keys[2]], ch: full.ch.slice(2) };
      parent.keys.splice(i, 0, midKey);
      parent.ch.splice(i, 1, left, right);
      return [left, right];
    }
    function insert(k, rec) {
      if (root.keys.length === MAX) {
        rec(`The root [${root.keys.join(", ")}] is full. Split it: the middle key moves up into a new root.`, view(new Map([[root, "bad"]])));
        const old = root; root = { keys: [], ch: [old] }; split(root, 0, rec);
        rec(`The tree grew one level taller, at the top. That's why every leaf stays at the same depth.`, view(new Map([[root, "good"]])));
      }
      let n = root;
      while (true) {
        if (n.keys.includes(k)) { rec(`${k} is already in the tree.`, view(new Map([[n, "hl"]]))); return; }
        if (!n.ch.length) {
          n.keys.push(k); n.keys.sort((a, b) => a - b);
          rec(`Leaf reached: insert ${k} in sorted position.`, view(new Map([[n, "good"]])));
          return;
        }
        let i = 0; while (i < n.keys.length && k > n.keys[i]) i++;
        rec(`At [${n.keys.join(", ")}]: ${k} belongs in child #${i}.`, view(new Map([[n, "hl"]])));
        if (n.ch[i].keys.length === MAX) {
          rec(`That child [${n.ch[i].keys.join(", ")}] is full. Split it before going down.`, view(new Map([[n.ch[i], "bad"]])));
          split(n, i, rec);
          rec(`Middle key ${n.keys[i]} moved up into the parent.`, view(new Map([[n, "good"]])));
          if (k > n.keys[i]) i++;
        }
        n = n.ch[i];
      }
    }
    function search() {
      const k = H.num(val), rec = recorder();
      if (k === null) return;
      let n = root;
      while (n) {
        if (n.keys.includes(k)) { rec(`Found ${k} in [${n.keys.join(", ")}].`, view(new Map([[n, "good"]]))); break; }
        let i = 0; while (i < n.keys.length && k > n.keys[i]) i++;
        rec(`At [${n.keys.join(", ")}]: go to child #${i}.`, view(new Map([[n, "hl"]])));
        if (!n.ch.length) { rec(`Reached a leaf: ${k} is not in the tree.`, view()); break; }
        n = n.ch[i];
      }
      v.setFrames(rec.frames);
    }
    const quiet = recorder();
    [10, 20, 5, 6, 12, 30, 7, 17].forEach((k) => insert(k, quiet));
    v.still({ msg: "Each node holds up to 3 sorted keys and up to 4 children. Full nodes split and push their middle key up.", parts: [view()] });
  });

  // ---------- Trie ----------
  register("trie", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["path", "var(--hl)"], ["end of a word", "var(--accent)"], ["new / matched", "var(--good)"]] });
    const root = { ch: {}, end: false };
    const add = (w) => { let n = root; for (const c of w) n = n.ch[c] || (n.ch[c] = { ch: {}, end: false }); n.end = true; };
    ["car", "cat", "cart", "dog", "do"].forEach(add);
    const view = (hl = new Map()) => {
      const go = (n, c) => ({ t: c, cls: hl.get(n) || (n.end ? "acc" : ""), ch: Object.keys(n.ch).sort().map((k) => go(n.ch[k], k)) });
      return { type: "tree", root: go(root, "•"), spread: 6, levelH: 56 };
    };
    const word = v.input("word", "card", "text");
    v.button("Insert", () => op("insert"), "primary");
    v.button("Search", () => op("search"));
    v.button("Starts with", () => op("prefix"));
    function op(o) {
      const w = word.value.trim().toLowerCase().replace(/[^a-z]/g, "").slice(0, 10), rec = recorder();
      if (!w) return;
      const hl = new Map();
      let n = root;
      hl.set(root, "hl");
      for (let i = 0; i < w.length; i++) {
        const c = w[i];
        if (!n.ch[c]) {
          if (o !== "insert") { rec(`No '${c}' child after "${w.slice(0, i)}": "${w}" is ${o === "prefix" ? "not a prefix of any word" : "not in the trie"}.`, view(hl)); return v.setFrames(rec.frames); }
          n.ch[c] = { ch: {}, end: false };
          n = n.ch[c]; hl.set(n, "good");
          rec(`No '${c}' yet: create a new node.`, view(hl));
        } else { n = n.ch[c]; hl.set(n, "hl"); rec(`Follow '${c}'.`, view(hl)); }
      }
      if (o === "insert") { n.end = true; hl.set(n, "good"); rec(`Mark the last node as the end of a word. Insert took ${w.length} steps: the word's length, not the number of words.`, view(hl)); }
      else if (o === "search") rec(n.end ? `"${w}" is a word (the node is marked as an end).` : `The path exists but isn't marked as an end, so "${w}" is only a prefix.`, view(hl));
      else {
        const found = [];
        const collect = (m, s) => { if (m.end) found.push(s); Object.keys(m.ch).sort().forEach((c) => { hl.set(m.ch[c], "good"); collect(m.ch[c], s + c); }); };
        collect(n, w);
        rec(`Words starting with "${w}": ${found.join(", ") || "none"}. This is how autocomplete works.`, view(hl));
      }
      v.setFrames(rec.frames);
    }
    v.still({ msg: "A trie stores words letter by letter. Words that share a beginning share a path.", parts: [view()] });
  });

  // ---------- Burst trie ----------
  register("bursttrie", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["path", "var(--hl)"], ["bursting", "var(--bad)"], ["changed", "var(--good)"]] });
    const LIMIT = 3;
    const root = { ch: {} }; // trie node: {ch: {c: node}}; container: {bucket: [...suffixes]}
    const view = (hl = new Map()) => {
      const go = (n, label) => n.bucket
        ? { t: label + " [" + (n.bucket.map((s) => s || "ε").join(", ")) + "]", cls: hl.get(n) || "" }
        : { t: label, cls: hl.get(n) || "acc", ch: Object.keys(n.ch).sort().map((k) => go(n.ch[k], k)) };
      return { type: "tree", root: go(root, "•"), box: true, spread: 10 };
    };
    const word = v.input("word", "", "text");
    v.button("Insert", () => { const w = clean(); if (w) { const rec = recorder(); insert(w, rec); v.setFrames(rec.frames); } }, "primary");
    v.button("Search", search);
    const clean = () => word.value.trim().toLowerCase().replace(/[^a-z]/g, "").slice(0, 10);
    function insert(w, rec) {
      let n = root, i = 0;
      const hl = new Map([[root, "hl"]]);
      while (!n.bucket) {
        if (i === w.length) { n.end = true; rec(`"${w}" ends at a trie node.`, view(hl)); return; }
        const c = w[i];
        if (!n.ch[c]) { n.ch[c] = { bucket: [] }; }
        n = n.ch[c]; i++; hl.set(n, "hl");
        if (!n.bucket) rec(`Follow '${c}'.`, view(hl));
      }
      const rest = w.slice(i);
      if (!n.bucket.includes(rest)) { n.bucket.push(rest); n.bucket.sort(); }
      hl.set(n, "good");
      rec(`Reached a container: store the rest of the word, "${rest || "ε"}", in it.`, view(hl));
      if (n.bucket.length > LIMIT) {
        rec(`The container holds more than ${LIMIT} items. <b>Burst</b> it into a trie node.`, view(new Map([[n, "bad"]])));
        const items = n.bucket; delete n.bucket; n.ch = {};
        items.forEach((s) => {
          if (!s) { n.end = true; return; }
          const c = s[0]; (n.ch[c] || (n.ch[c] = { bucket: [] })).bucket.push(s.slice(1));
        });
        rec(`Each suffix moved into a new container by its first letter. Small containers are cheap to scan; the trie part keeps them small.`, view(new Map(Object.values(n.ch).map((m) => [m, "good"]))));
      }
    }
    function search() {
      const w = clean(), rec = recorder();
      if (!w) return;
      let n = root, i = 0; const hl = new Map([[root, "hl"]]);
      while (!n.bucket) {
        if (i === w.length) { rec(n.end ? `Found "${w}".` : `"${w}" is not stored.`, view(hl)); return v.setFrames(rec.frames); }
        n = n.ch[w[i]]; i++;
        if (!n) { rec(`No branch for '${w[i - 1]}': not found.`, view(hl)); return v.setFrames(rec.frames); }
        hl.set(n, "hl"); if (!n.bucket) rec(`Follow '${w[i - 1]}'.`, view(hl));
      }
      const rest = w.slice(i), ok = n.bucket.includes(rest);
      hl.set(n, ok ? "good" : "hl");
      rec(`Scan the container for "${rest || "ε"}": ${ok ? "found!" : "not found."}`, view(hl));
      v.setFrames(rec.frames);
    }
    const quiet = recorder();
    ["cat", "car", "cab", "dog", "dot", "apple"].forEach((w) => insert(w, quiet));
    v.still({ msg: "A burst trie keeps small lists (containers) at the leaves. When one gets too big, it bursts into a trie node. Try inserting \"cap\".", parts: [view()] });
  });

  // ---------- Huffman coding ----------
  register("huffman", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["two smallest", "var(--hl)"], ["new parent", "var(--good)"]] });
    const txt = v.input("text", "abracadabra", "text", "wide");
    v.button("Build tree ▶", run, "primary");
    function run() {
      const s = txt.value.slice(0, 40), rec = recorder();
      if (!s) return;
      const freq = {}; for (const c of s) freq[c] = (freq[c] || 0) + 1;
      let id = 0;
      let forest = Object.entries(freq).map(([c, f]) => ({ c, f, id: id++ }));
      const lbl = (c) => (c === " " ? "␣" : c);
      const tv = (n, hl) => ({ t: n.c != null ? `${lbl(n.c)}:${n.f}` : n.f, cls: hl.has(n.id) ? hl.get(n.id) : "", ch: n.l ? [Object.assign(tv(n.l, hl), { el: 0 }), Object.assign(tv(n.r, hl), { el: 1 })] : [] });
      const P = (hl = new Map()) => ({ type: "tree", roots: [...forest].sort((a, b) => a.f - b.f || a.id - b.id).map((n) => tv(n, hl)), box: true, spread: 8, levelH: 58 });
      rec(`Count each character: ${Object.entries(freq).map(([c, f]) => `${lbl(c)}=${f}`).join(", ")}. Each one starts as its own tiny tree.`, P());
      while (forest.length > 1) {
        forest.sort((a, b) => a.f - b.f || a.id - b.id);
        const [x, y] = forest;
        rec(`Take the two smallest: ${x.c != null ? lbl(x.c) + ":" : ""}${x.f} and ${y.c != null ? lbl(y.c) + ":" : ""}${y.f}.`, P(new Map([[x.id, "hl"], [y.id, "hl"]])));
        const z = { f: x.f + y.f, l: x, r: y, id: id++ };
        forest = forest.slice(2).concat(z);
        rec(`Join them under a new parent with weight ${z.f}.`, P(new Map([[z.id, "good"]])));
      }
      const codes = {};
      const walk = (n, code) => { if (n.c != null) codes[n.c] = code || "0"; else { walk(n.l, code + "0"); walk(n.r, code + "1"); } };
      walk(forest[0], "");
      const bits = [...s].reduce((t, c) => t + codes[c].length, 0);
      rec(`Read each code from the root: left = 0, right = 1. Frequent letters get short codes. "${s}" takes ${bits} bits instead of ${s.length * 8} (8 per char).`,
        P(), { type: "rows", rows: [{ cells: Object.keys(codes).sort((a, b) => freq[b] - freq[a]).map((c) => ({ t: `${lbl(c)} = ${codes[c]}` })) }] });
      v.setFrames(rec.frames);
    }
    run();
  });

  // ---------- Union-Find ----------
  register("unionfind", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["path followed", "var(--hl)"], ["root", "var(--accent)"], ["changed", "var(--good)"]] });
    const N = 10;
    let parent = [...Array(N).keys()], size = new Array(N).fill(1);
    const a = v.input("a", "1", "number"), b = v.input("b", "2", "number");
    v.button("Union(a, b)", () => op("union"), "primary");
    v.button("Find(a)", () => op("find"));
    v.button("Connected?", () => op("conn"));
    v.button("Reset", () => { parent = [...Array(N).keys()]; size.fill(1); v.still({ msg: "Every element is its own set.", parts: P() }); });
    const P = (hl = {}) => {
      const kids = Array.from({ length: N }, () => []);
      parent.forEach((p, i) => { if (p !== i) kids[p].push(i); });
      const go = (i) => ({ t: i, cls: hl[i] || (parent[i] === i ? "acc" : ""), ch: kids[i].map(go) });
      return [{ type: "tree", roots: parent.map((p, i) => (p === i ? go(i) : null)).filter(Boolean), spread: 10, levelH: 56 },
        { type: "rows", rows: [{ label: "parent", cells: parent.map((p, i) => ({ t: p, sub: i, cls: hl[i] || "" })) }] }];
    };
    function find(x, rec) {
      const path = []; let r = x, hl = {};
      while (parent[r] !== r) { path.push(r); hl[r] = "hl"; rec(`find(${x}): ${r}'s parent is ${parent[r]}, keep going up.`, P(hl)); r = parent[r]; }
      hl[r] = "hl"; rec(`${r} is its own parent, so ${r} is the root (the set's representative).`, P(hl));
      if (path.length > 1) { path.forEach((p) => { parent[p] = r; hl[p] = "good"; }); rec(`Path compression: point ${path.join(", ")} straight at ${r}. Future finds are almost O(1).`, P(hl)); }
      return r;
    }
    function op(o) {
      const x = H.num(a), y = H.num(b), rec = recorder();
      if (x === null || x < 0 || x >= N || ((o !== "find") && (y === null || y < 0 || y >= N))) return v.still({ msg: `Use numbers 0–${N - 1}.`, parts: P() });
      if (o === "find") { const r = find(x, rec); rec(`find(${x}) = ${r}.`, P({ [r]: "good" })); }
      else {
        const rx = find(x, rec), ry = find(y, rec);
        if (o === "conn") rec(rx === ry ? `Same root (${rx}): ${x} and ${y} are connected.` : `Different roots (${rx} vs ${ry}): not connected.`, P({ [rx]: "good", [ry]: "good" }));
        else if (rx === ry) rec(`${x} and ${y} are already in the same set.`, P());
        else {
          const [big, small] = size[rx] >= size[ry] ? [rx, ry] : [ry, rx];
          parent[small] = big; size[big] += size[small];
          rec(`Union by size: attach the smaller tree (root ${small}) under the bigger one (root ${big}).`, P({ [small]: "good" }));
        }
      }
      v.setFrames(rec.frames);
    }
    const quiet = recorder();
    [[1, 2], [3, 4], [2, 4], [5, 6], [7, 8], [6, 8]].forEach(([x, y]) => { const rx = find(x, quiet), ry = find(y, quiet); if (rx !== ry) { const [bg, sm] = size[rx] >= size[ry] ? [rx, ry] : [ry, rx]; parent[sm] = bg; size[bg] += size[sm]; } });
    v.still({ msg: "Each set is a tree; the root names the set. Union joins two trees; Find walks up to the root.", parts: P() });
  });

  // ---------- Recursion: call stack + call tree ----------
  register("recursion", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["running now", "var(--hl)"], ["returned", "var(--good)"]] });
    const fn = v.select([["fact", "factorial(n)"], ["fib", "fibonacci(n)"], ["sum", "sumDigits(n)"]], "fact", "");
    const n = v.input("n", "4", "number");
    v.button("Run ▶", run, "primary");
    function run() {
      const rec = recorder(), k = Math.max(0, Math.min(fn.value === "fib" ? 6 : fn.value === "sum" ? 99999 : 8, H.num(n) ?? 4));
      const stack = [];
      const stackPart = () => ({ type: "rows", title: "Call stack (top = running now)", rowGap: 4, rows: stack.length ? [...stack].reverse().map((s, i) => ({ cells: [{ t: s.label + (s.ret != null ? " = " + s.ret : ""), cls: i === 0 ? (s.ret != null ? "good" : "hl") : "" }] })) : [{ cells: [{ t: "(empty)", cls: "empty" }] }], cellW: 200 });
      if (fn.value === "fib") {
        let id = 0;
        const tree = { t: `fib(${k})`, ch: [], id: id++ };
        const go = (m, node) => {
          stack.push({ label: `fib(${m})` }); node.cls = "hl";
          rec(m < 2 ? `fib(${m}) is a base case: return ${m}.` : `fib(${m}) calls fib(${m - 1}) and fib(${m - 2}).`, { type: "tree", root: tree, levelH: 52 }, stackPart());
          let r;
          if (m < 2) r = m;
          else {
            const a = { t: `fib(${m - 1})`, ch: [] }, b = { t: `fib(${m - 2})`, ch: [] };
            node.ch.push(a); node.cls = "";
            r = go(m - 1, a);
            node.ch.push(b);
            r += go(m - 2, b);
          }
          node.cls = "good"; node.sub = "= " + r; stack[stack.length - 1].ret = r;
          rec(`fib(${m}) returns ${r}.`, { type: "tree", root: tree, levelH: 52 }, stackPart());
          stack.pop();
          return r;
        };
        go(k, tree);
        rec(`Notice how fib(${Math.max(0, k - 2)}) and smaller were computed more than once. That's why plain recursive Fibonacci is O(2ⁿ).`, { type: "tree", root: tree, levelH: 52 }, stackPart());
      } else {
        const isF = fn.value === "fact";
        const go = (m) => {
          const label = isF ? `factorial(${m})` : `sumDigits(${m})`;
          stack.push({ label });
          const base = isF ? m <= 1 : m < 10;
          rec(base ? `${label}: base case, no more calls.` : `${label} needs ${isF ? `${m} × factorial(${m - 1})` : `${m % 10} + sumDigits(${Math.floor(m / 10)})`}, so it calls itself and waits.`, stackPart());
          const r = base ? (isF ? 1 : m) : isF ? m * go(m - 1) : (m % 10) + go(Math.floor(m / 10));
          stack[stack.length - 1].ret = r;
          rec(`${label} returns ${r}${base ? "" : " to the caller below it"}.`, stackPart());
          stack.pop();
          return r;
        };
        const r = go(k);
        rec(`Final answer: ${r}. Every call waited on the stack until the call above it finished.`, stackPart());
      }
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Pick a function and press Run to watch calls pile up on the stack and then return.", parts: [] });
  });

  // ---------- Recursive binary search (divide and conquer) ----------
  register("recsearch", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["middle", "var(--hl)"], ["found", "var(--good)"]] });
    let arr = [];
    const gen = () => { const s = new Set(); while (s.size < 15) s.add(1 + Math.floor(Math.random() * 99)); arr = [...s].sort((a, b) => a - b); };
    gen();
    const t = v.input("find", String(arr[9]), "number");
    v.button("Search ▶", run, "primary");
    v.button("New numbers", () => { gen(); t.value = arr[9]; v.still({ msg: "New sorted array.", parts: [bars()] }); });
    const bars = (cls = {}, range) => ({ type: "bars", arr: arr.slice(), cls, range, height: 150 });
    function run() {
      const x = H.num(t), rec = recorder(), calls = [];
      const st = () => ({ type: "rows", title: "Call stack", rowGap: 4, rows: [...calls].reverse().map((c, i) => ({ cells: [{ t: c, cls: i === 0 ? "hl" : "" }] })), cellW: 190 });
      const go = (lo, hi) => {
        calls.push(`search(lo=${lo}, hi=${hi})`);
        if (lo > hi) { rec(`lo > hi: the range is empty. Base case: return −1 (not found).`, bars(), st()); calls.pop(); return -1; }
        const mid = (lo + hi) >> 1;
        rec(`Look at the middle, index ${mid} (${arr[mid]}).`, bars({ [mid]: "cmp" }, [lo, hi]), st());
        let r;
        if (arr[mid] === x) { rec(`Found ${x}! Base case: return ${mid}.`, bars({ [mid]: "done" }, [lo, hi]), st()); r = mid; }
        else if (x < arr[mid]) { rec(`${x} < ${arr[mid]}: solve the smaller problem on the left half.`, bars({ [mid]: "cmp" }, [lo, mid - 1]), st()); r = go(lo, mid - 1); }
        else { rec(`${x} > ${arr[mid]}: solve the smaller problem on the right half.`, bars({ [mid]: "cmp" }, [mid + 1, hi]), st()); r = go(mid + 1, hi); }
        calls.pop();
        return r;
      };
      const r = go(0, arr.length - 1);
      rec(r >= 0 ? `Answer ${r} passes back down the stack. Each call halved the problem: O(log n).` : `${x} isn't in the array.`, bars(r >= 0 ? { [r]: "done" } : {}), st());
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Divide and conquer: split the problem in half, solve one half recursively.", parts: [bars()] });
  });
})();
