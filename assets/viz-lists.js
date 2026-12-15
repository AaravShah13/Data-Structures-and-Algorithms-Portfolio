/* Visualizers: linked lists, stacks, queues, hashing, skip list */
(function () {
  const { register, H } = window.VIZ;
  const LEG = [["visiting", "var(--hl)"], ["new / found", "var(--good)"], ["removing", "var(--bad)"]];

  // ---------- Linked lists (singly, doubly, circular, sorted) ----------
  function listViz({ kinds, sorted = false, start }) {
    return (el, { createViz, recorder }) => {
      const v = createViz(el, { legend: LEG });
      let list = (start || [8, 3, 15, 4]).slice();
      if (sorted) list.sort((a, b) => a - b);
      const kindSel = kinds.length > 1 ? v.select(kinds, kinds[0][0], "Type:") : { value: kinds[0][0] };
      const val = v.input("value", "10", "number");
      let idx = null;
      if (sorted) {
        v.button("Insert (keeps order)", () => op("sorted"), "primary");
      } else {
        v.button("Add first", () => op("first"));
        v.button("Add last", () => op("last"), "primary");
        idx = v.input("index", "2", "number");
        v.button("Insert at", () => op("at"));
      }
      v.button("Remove value", () => op("remove"));
      v.button("Find", () => op("find"));
      if (kinds.some((k) => k[0].startsWith("d"))) v.button("Walk backward", () => op("back"));
      if (kindSel.addEventListener) kindSel.addEventListener("change", () => show());
      const kind = () => kindSel.value;
      const P = (hl = {}, items = list) => {
        const ptrs = {};
        if (items.length) { ptrs[0] = "head"; ptrs[items.length - 1] = items.length === 1 ? "head/tail" : "tail"; }
        if (kind() === "single" && !sorted) delete ptrs[items.length - 1], items.length === 1 && (ptrs[0] = "head");
        Object.entries(hl).forEach(([k, c]) => { if (typeof c === "object") ptrs[k] = c.p; });
        return { type: "list", kind: kind(), ptrs, nodes: items.map((t, k) => ({ t, cls: typeof hl[k] === "object" ? hl[k].c : hl[k] || "" })) };
      };
      function show(msg) {
        const k = kind();
        const m = msg || (k === "single" ? "Each node holds a value and a <b>next</b> reference. Only the head is known." :
          k === "double" ? "Each node has <b>next</b> and <b>prev</b>, so you can walk both ways and remove in O(1) given the node." :
          k === "circular" ? "The last node points back to the head: there is no null at the end." :
          "Doubly linked <i>and</i> circular: head.prev is the tail.");
        v.still({ msg: m, parts: [P()] });
      }
      function op(o) {
        const x = H.num(val), rec = recorder();
        if (o !== "back" && x === null) return show("Type a value first.");
        if (o === "first") {
          rec(`Create a node for ${x}. Its next points at the current head.`, P());
          list.unshift(x);
          rec(`Move head to the new node. O(1): no walking needed.`, P({ 0: "good" }));
        } else if (o === "last") {
          const hasTail = kind() !== "single";
          if (!hasTail) for (let k = 0; k < list.length; k++) rec(`Walk to the end: node ${list[k]}${k === list.length - 1 ? " is the last one." : "…"}`, P({ [k]: { c: "hl", p: "current" } }));
          else rec(`This list keeps a <b>tail</b> reference, so we jump straight to the end.`, P({ [list.length - 1]: "hl" }));
          list.push(x);
          rec(`Link the old last node to ${x}. ${hasTail ? "O(1)." : "Walking made this O(n). Keeping a tail reference would make it O(1)."}`, P({ [list.length - 1]: "good" }));
        } else if (o === "at") {
          const i = H.num(idx);
          if (i === null || i < 0 || i > list.length) return show(`Index must be 0..${list.length}.`);
          for (let k = 0; k < i; k++) rec(`Walk to index ${i - 1} (the node before the spot): at index ${k}.`, P({ [k]: { c: "hl", p: "current" } }));
          list.splice(i, 0, x);
          rec(`Point the new node at the next node, then point the previous node at the new one.`, P({ [i]: "good" }));
        } else if (o === "sorted") {
          let k = 0;
          while (k < list.length && list[k] < x) { rec(`${list[k]} < ${x}, keep walking.`, P({ [k]: { c: "hl", p: "current" } })); k++; }
          if (k < list.length) rec(`${list[k]} ≥ ${x}, so ${x} goes right before it.`, P({ [k]: { c: "hl", p: "current" } }));
          else rec(`Reached the end, so ${x} is the largest and goes last.`, P());
          list.splice(k, 0, x);
          rec(`Linked ${x} in. The list stays sorted, so the min is always the head and the max the tail.`, P({ [k]: "good" }));
        } else if (o === "remove" || o === "find") {
          let k = 0;
          for (; k < list.length; k++) {
            rec(`Is ${list[k]} equal to ${x}?`, P({ [k]: { c: "hl", p: "current" } }));
            if (list[k] === x) break;
            if (sorted && list[k] > x) { rec(`${list[k]} > ${x}. The list is sorted, so ${x} can't be further along. Stop early.`, P({ [k]: "hl" })); k = list.length; break; }
          }
          if (k >= list.length) rec(`${x} is not in the list.`, P());
          else if (o === "find") rec(`Found ${x} at position ${k}.`, P({ [k]: "good" }));
          else {
            rec(`Found it. Re-link around the node: ${k === 0 ? "head moves to the next node" : `node ${list[k - 1]} now points past it`}.`, P({ [k]: "bad" }));
            list.splice(k, 1);
            rec(`Removed ${x}. The garbage collector frees the unlinked node.`, P());
          }
        } else if (o === "back") {
          for (let k = list.length - 1; k >= 0; k--) rec(`Follow <b>prev</b>: ${list[k]}`, P({ [k]: { c: "hl", p: "current" } }));
          rec("Walking backward is only possible because each node stores prev.", P());
        }
        v.setFrames(rec.frames);
      }
      show();
    };
  }
  register("linkedlist", listViz({ kinds: [["single", "Singly linked"]] }));
  register("dlist", listViz({ kinds: [["double", "Doubly linked"], ["circular", "Circular"], ["dcircular", "Doubly circular"]] }));
  register("sortedlist", listViz({ kinds: [["double", "Sorted doubly linked"]], sorted: true, start: [3, 8, 12, 20] }));

  // ---------- Stack ----------
  register("stack", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: LEG });
    let st = [4, 9, 2];
    const val = v.input("value", "7", "number");
    v.button("Push", () => op("push"), "primary");
    v.button("Pop", () => op("pop"));
    v.button("Peek", () => op("peek"));
    v.sep();
    const br = v.input("brackets", "{[()()]}", "text");
    v.button("Check balanced", balanced);
    const P = (hl = {}, s = st) => ({ type: "rows", rows: s.length ? s.map((x, k) => ({ cells: [{ t: x, cls: hl[k] || "", top: k === s.length - 1 ? "top" : "" }] })).reverse() : [{ cells: [{ t: "empty", cls: "empty" }] }], rowGap: 4, cellW: 80 });
    function op(o) {
      const rec = recorder(), x = H.num(val);
      if (o === "push") { if (x === null) return; st.push(x); rec(`push(${x}): put it on top. O(1).`, P({ [st.length - 1]: "good" })); }
      else if (!st.length) rec("The stack is empty. pop/peek would throw an exception.", P());
      else if (o === "pop") { rec(`pop() removes the top item: ${st[st.length - 1]}.`, P({ [st.length - 1]: "bad" })); const y = st.pop(); rec(`Returned ${y}. Last in, first out (LIFO).`, P()); }
      else rec(`peek() looks at the top (${st[st.length - 1]}) without removing it.`, P({ [st.length - 1]: "hl" }));
      v.setFrames(rec.frames);
    }
    function balanced() {
      const rec = recorder(), s = [], pairs = { ")": "(", "]": "[", "}": "{" }, text = br.value.slice(0, 20);
      let ok = true;
      for (const ch of text) {
        if ("([{".includes(ch)) { s.push(ch); rec(`'${ch}' opens: push it.`, P({ [s.length - 1]: "good" }, s)); }
        else if (")]}".includes(ch)) {
          if (!s.length || s[s.length - 1] !== pairs[ch]) { rec(`'${ch}' has no matching opener on top. Not balanced!`, P({ [s.length - 1]: "bad" }, s)); ok = false; break; }
          rec(`'${ch}' matches the top '${s[s.length - 1]}': pop.`, P({ [s.length - 1]: "bad" }, s)); s.pop();
        }
      }
      if (ok) rec(s.length ? "Leftover openers on the stack: not balanced." : "Stack is empty at the end: balanced!", P({}, s));
      v.setFrames(rec.frames);
    }
    v.still({ msg: "A stack only lets you touch the top.", parts: [P()] });
  });

  // ---------- Queue (circular array) and Deque ----------
  function ringViz(isDeque) {
    return (el, { createViz, recorder }) => {
      const v = createViz(el, { legend: LEG });
      const CAP = 8;
      let buf = new Array(CAP).fill(null), head = 0, size = 0;
      [5, 12, 7].forEach((x) => { buf[(head + size) % CAP] = x; size++; });
      const val = v.input("value", "9", "number");
      if (isDeque) {
        v.button("Add first", () => op("addFirst"));
        v.button("Add last", () => op("addLast"), "primary");
        v.button("Remove first", () => op("removeFirst"));
        v.button("Remove last", () => op("removeLast"));
      } else {
        v.button("Enqueue", () => op("addLast"), "primary");
        v.button("Dequeue", () => op("removeFirst"));
        v.button("Peek", () => op("peek"));
      }
      const P = (hl = {}) => {
        const tail = (head + size - 1 + CAP) % CAP;
        const cells = buf.map((x, k) => {
          let top = "";
          if (size && k === head) top = isDeque ? "front" : "front";
          if (size && k === tail) top = top ? "front/back" : isDeque ? "back" : "rear";
          return { t: x ?? "", sub: k, top, cls: hl[k] || (x === null ? "empty" : "") };
        });
        const order = []; for (let k = 0; k < size; k++) order.push(buf[(head + k) % CAP]);
        return [{ type: "rows", rows: [{ label: "array", cells }] }, { type: "list", nodes: order.map((t) => ({ t })), noNull: true, empty: "(empty)" }];
      };
      function op(o) {
        const rec = recorder(), x = H.num(val);
        if (o.startsWith("add")) {
          if (x === null) return;
          if (size === CAP) { rec("The buffer is full. A real implementation would grow it (like a dynamic array).", P()); return v.setFrames(rec.frames); }
          if (o === "addLast") { const k = (head + size) % CAP; buf[k] = x; size++; rec(`Write ${x} at index (front + size) % ${CAP} = ${k}.${k < head ? " It wrapped around to the start!" : ""}`, P({ [k]: "good" })); }
          else { head = (head - 1 + CAP) % CAP; buf[head] = x; size++; rec(`Move front back one: (front − 1 + ${CAP}) % ${CAP} = ${head}, and write ${x} there.`, P({ [head]: "good" })); }
        } else if (!size) rec("Empty: nothing to remove.", P());
        else if (o === "peek") rec(`peek() returns the front item, ${buf[head]}.`, P({ [head]: "hl" }));
        else if (o === "removeFirst") { rec(`Remove the front item, ${buf[head]}.`, P({ [head]: "bad" })); buf[head] = null; head = (head + 1) % CAP; size--; rec(`Front moves to index ${head}. No shifting needed: O(1).`, P()); }
        else { const k = (head + size - 1) % CAP; rec(`Remove the back item, ${buf[k]}.`, P({ [k]: "bad" })); buf[k] = null; size--; rec("Done. O(1).", P()); }
        v.setFrames(rec.frames);
      }
      v.still({ msg: isDeque ? "A deque (double-ended queue) adds and removes at both ends. Here it's a circular array." : "A queue is first in, first out. A circular array lets both ends move without shifting items.", parts: P() });
    };
  }
  register("queue", ringViz(false));
  register("deque", ringViz(true));

  // ---------- LRU cache ----------
  register("lru", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["hit / moved to front", "var(--good)"], ["evicted", "var(--bad)"], ["checking", "var(--hl)"]] });
    const CAP = 4;
    let order = [["c", 3], ["b", 2], ["a", 1]];  // most recent first
    const key = v.input("key", "d", "text");
    const val = v.input("value", "4", "number");
    v.button("Put", () => op("put"), "primary");
    v.button("Get", () => op("get"));
    const P = (hl = {}, mapHl) => [
      { type: "text", text: `Recency list (most recent → least recent), capacity ${CAP}` },
      { type: "list", kind: "double", nodes: order.map(([k, x], i) => ({ t: `${k}=${x}`, cls: hl[i] || "" })), ptrs: order.length ? { 0: "MRU", [order.length - 1]: order.length > 1 ? "LRU" : "MRU/LRU" } : {}, noNull: true },
      { type: "rows", title: "Hash map: key → node", rows: [{ cells: order.length ? [...order].sort().map(([k]) => ({ t: `${k} → •`, cls: k === mapHl ? "hl" : "" })) : [{ t: "empty", cls: "empty" }] }] },
    ];
    function op(o) {
      const k = key.value.trim().slice(0, 6), x = H.num(val), rec = recorder();
      if (!k) return;
      const i = order.findIndex(([q]) => q === k);
      rec(`Look up "${k}" in the hash map: O(1).`, P({}, k));
      if (o === "get") {
        if (i < 0) rec(`Miss: "${k}" isn't cached. Return null / -1.`, P());
        else { rec(`Hit: value ${order[i][1]}.`, P({ [i]: "hl" }, k)); order.unshift(order.splice(i, 1)[0]); rec(`Move it to the front: it's now the most recently used.`, P({ 0: "good" }, k)); }
      } else {
        if (x === null) return;
        if (i >= 0) { order.splice(i, 1); order.unshift([k, x]); rec(`Key exists: update the value and move it to the front.`, P({ 0: "good" }, k)); }
        else {
          if (order.length === CAP) { const last = order.length - 1; rec(`Cache is full. Evict the least recently used: "${order[last][0]}".`, P({ [last]: "bad" })); order.pop(); }
          order.unshift([k, x]); rec(`Insert "${k}" at the front and add it to the map.`, P({ 0: "good" }, k));
        }
      }
      v.setFrames(rec.frames);
    }
    v.still({ msg: "An LRU cache = hash map (fast lookup) + doubly linked list (fast reordering). Both operations are O(1).", parts: P() });
  });

  // ---------- Hash map with chaining ----------
  register("hashmap", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["bucket being used", "var(--hl)"], ["inserted / found", "var(--good)"], ["removed", "var(--bad)"]] });
    let cap = 8, buckets = [];
    const hash = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
    const init = () => { buckets = Array.from({ length: cap }, () => []); };
    init();
    [["cat", 3], ["dog", 5], ["owl", 2], ["fox", 7]].forEach(([k, x]) => buckets[hash(k) % cap].push([k, x]));
    const key = v.input("key", "bee", "text");
    const val = v.input("value", "1", "number");
    v.button("Put", () => op("put"), "primary");
    v.button("Get", () => op("get"));
    v.button("Remove", () => op("remove"));
    const count = () => buckets.reduce((s, b) => s + b.length, 0);
    const P = (hb = -1, hi = -1, cls = "good") => ({
      type: "rows", rowGap: 6, title: `size ${count()} · capacity ${cap} · load factor ${(count() / cap).toFixed(2)}`,
      rows: buckets.map((b, k) => ({ label: `[${k}]`, cells: b.length ? b.map(([q, x], j) => ({ t: `${q}:${x}`, cls: k === hb ? (j === hi ? cls : "hl") : "", arrow: true })) : [{ t: "", cls: k === hb ? "hl" : "empty" }] })),
    });
    function op(o) {
      const k = key.value.trim().slice(0, 8), x = H.num(val), rec = recorder();
      if (!k) return;
      const h = hash(k), b = h % cap;
      rec(`hash("${k}") = ${h}. Bucket = ${h} % ${cap} = ${b}.`, P(b));
      const chain = buckets[b];
      let j = 0;
      for (; j < chain.length; j++) { rec(`Check "${chain[j][0]}" in the chain: equal to "${k}"?`, P(b, j, "hl")); if (chain[j][0] === k) break; }
      if (o === "put") {
        if (x === null) return;
        if (j < chain.length) { chain[j][1] = x; rec(`Key exists: update its value to ${x}.`, P(b, j)); }
        else {
          chain.push([k, x]); rec(`Not found: add ("${k}", ${x}) to bucket ${b}.`, P(b, chain.length - 1));
          if (count() / cap > 0.75) {
            rec(`Load factor ${(count() / cap).toFixed(2)} > 0.75: too crowded. Resize to ${cap * 2} buckets and rehash everything.`, P());
            const all = buckets.flat(); cap *= 2; init(); all.forEach(([q, y]) => buckets[hash(q) % cap].push([q, y]));
            rec(`Rehashed. Chains are short again, so operations stay O(1) on average.`, P());
          }
        }
      } else if (j >= chain.length) rec(`"${k}" is not in the map.`, P(b));
      else if (o === "get") rec(`Found: "${k}" → ${chain[j][1]}.`, P(b, j));
      else { rec(`Found "${k}": unlink it from the chain.`, P(b, j, "bad")); chain.splice(j, 1); rec("Removed.", P(b)); }
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Each key's hash picks a bucket. Keys that land in the same bucket share a chain (a small linked list).", parts: [P()] });
  });

  // ---------- Bloom filter ----------
  register("bloom", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["bits for this word", "var(--hl)"], ["bit set", "var(--accent)"], ["bit is 0", "var(--bad)"]] });
    const M = 24, bits = new Array(M).fill(0), added = [];
    const hs = (s, seed) => { let h = seed; for (const ch of s) h = (Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0); return h % M; };
    const H3 = (s) => [...new Set([hs(s, 2166136261), hs(s, 5381), hs(s, 7919)])];
    const word = v.input("word", "apple", "text");
    v.button("Add", () => op("add"), "primary");
    v.button("Might contain?", () => op("check"));
    const P = (hl = [], bad = []) => [
      { type: "rows", rows: [{ cells: bits.map((b, k) => ({ t: b, sub: k, cls: bad.includes(k) ? "bad" : hl.includes(k) ? "hl" : b ? "acc" : "" })) }], cellW: 26 },
      { type: "text", text: added.length ? "Added: " + added.join(", ") : "Nothing added yet" },
    ];
    function op(o) {
      const w = word.value.trim().toLowerCase().slice(0, 12), rec = recorder();
      if (!w) return;
      const hsh = H3(w);
      rec(`Run "${w}" through 3 hash functions → bit positions ${hsh.join(", ")}.`, P(hsh));
      if (o === "add") { hsh.forEach((k) => (bits[k] = 1)); if (!added.includes(w)) added.push(w); rec(`Set those bits to 1. The word itself is NOT stored.`, P(hsh)); }
      else {
        const zero = hsh.filter((k) => !bits[k]);
        if (zero.length) rec(`Bit ${zero.join(", ")} is 0, so "${w}" was <b>definitely never added</b>.`, P(hsh, zero));
        else rec(added.includes(w) ? `All bits are 1: "${w}" is <b>probably</b> in the set (and it is).` : `All bits are 1, but "${w}" was never added! This is a <b>false positive</b>: other words set those bits.`, P(hsh));
      }
      v.setFrames(rec.frames);
    }
    ["cat", "dog", "fish"].forEach((w) => { H3(w).forEach((k) => (bits[k] = 1)); added.push(w); });
    v.still({ msg: "A Bloom filter answers \"definitely not\" or \"maybe yes\" using only a few bits.", parts: P() });
  });

  // ---------- Skip list ----------
  register("skiplist", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["search path", "var(--hl)"], ["inserted / found", "var(--good)"]] });
    const MAXL = 4;
    let items = []; // {k, h}
    const rl = () => { let h = 1; while (h < MAXL && Math.random() < 0.5) h++; return h; };
    [3, 7, 12, 19, 25, 31].forEach((k) => items.push({ k, h: rl() }));
    items[2].h = Math.max(items[2].h, 3); items[4].h = Math.max(items[4].h, 2);
    const val = v.input("value", "15", "number");
    v.button("Search", () => op("search"), "primary");
    v.button("Insert", () => op("insert"));
    v.button("Remove", () => op("remove"));
    const P = (hl = {}, newK) => {
      const levels = Math.max(1, ...items.map((x) => x.h));
      const rows = [];
      for (let L = levels; L >= 1; L--) {
        const cells = [{ t: "H", cls: hl[`H${L}`] || "acc" }];
        items.forEach((x) => cells.push(x.h >= L ? { t: x.k, cls: hl[`${x.k}:${L}`] || (x.k === newK ? "good" : ""), arrow: false } : null));
        rows.push({ label: `L${L}`, cells });
      }
      return { type: "rows", rows, rowGap: 10 };
    };
    function search(x, rec) {
      const levels = Math.max(1, ...items.map((y) => y.h)), hl = {};
      let pos = -1; // index of current item, -1 = head
      for (let L = levels; L >= 1; L--) {
        hl[pos < 0 ? `H${L}` : `${items[pos].k}:${L}`] = "hl";
        while (true) {
          let nx = pos + 1; while (nx < items.length && items[nx].h < L) nx++;
          if (nx < items.length && items[nx].k < x) { pos = nx; hl[`${items[pos].k}:${L}`] = "hl"; rec(`Level ${L}: next is ${items[pos].k} < ${x}, move right.`, P(hl)); }
          else { rec(`Level ${L}: next is ${nx < items.length ? items[nx].k : "the end"}${nx < items.length ? ` ≥ ${x}` : ""}, so drop down a level.`, P(hl)); break; }
        }
      }
      return { pos, hl };
    }
    function op(o) {
      const x = H.num(val), rec = recorder();
      if (x === null) return;
      rec("Start at the top-left of the head and move right while the next value is smaller.", P());
      const { pos, hl } = search(x, rec);
      const at = pos + 1, found = at < items.length && items[at].k === x;
      if (o === "search") rec(found ? `Found ${x}! Skipping ahead on the upper levels made this O(log n) on average.` : `${x} is not in the list.`, P(found ? { ...hl, [`${x}:1`]: "good" } : hl));
      else if (o === "insert") {
        if (found) rec(`${x} is already there.`, P(hl));
        else { const h = rl(); items.splice(at, 0, { k: x, h }); rec(`Insert ${x} on level 1. Flip coins for its height: ${h} level${h > 1 ? "s" : ""}.`, P({}, x)); }
      } else if (found) { rec(`Unlink ${x} from every level it appears on.`, P({ ...hl, [`${x}:1`]: "good" })); items.splice(at, 1); rec("Removed.", P()); }
      else rec(`${x} is not in the list.`, P(hl));
      v.setFrames(rec.frames);
    }
    v.still({ msg: "A skip list is a sorted linked list with \"express lanes\" built by coin flips.", parts: [P()] });
  });
})();
