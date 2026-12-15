/* Visualizers: sorting and arrays */
(function () {
  const { register, H } = window.VIZ;
  const SORT_LEGEND = [["comparing", "var(--hl)"], ["swapping / writing", "var(--bad)"], ["pivot / key / min", "#a259d9"], ["in final place", "var(--good)"]];
  const bars = (arr, cls = {}, extra = {}) => ({ type: "bars", arr: arr.slice(), cls, ...extra });
  const doneMap = (set, extra = {}) => { const m = {}; set.forEach((k) => (m[k] = "done")); return Object.assign(m, extra); };

  // Generic sorting visualizer: numbers input + random + sort
  function sortViz(gen, { n = 12, lo = 5, hi = 99, initial, legend = SORT_LEGEND, note } = {}) {
    return (el, { createViz, recorder }) => {
      const v = createViz(el, { legend });
      const inp = v.input("numbers, comma separated", (initial || H.rand(n, lo, hi)).join(", "), "text", "wide");
      v.button("Random", () => { inp.value = H.rand(n, lo, hi).join(", "); preview(); });
      v.button("Sort ▶", run, "primary");
      inp.addEventListener("change", preview);
      function nums() { return H.parseNums(inp.value, 30).map((x) => Math.max(lo === 0 ? 0 : 1, Math.min(hi, x))); }
      function preview() { v.still({ msg: note || "Press <b>Sort</b> to watch it step by step.", parts: [bars(nums())] }); }
      function run() {
        const arr = nums();
        if (arr.length < 2) return v.still({ msg: "Enter at least two numbers.", parts: [] });
        const rec = recorder();
        gen(arr, rec);
        v.setFrames(rec.frames);
      }
      preview();
    };
  }

  // ---------- Bubble sort ----------
  register("bubble", sortViz((a, rec) => {
    const n = a.length, done = new Set();
    rec("Start: compare neighbours and swap them if they are out of order.", bars(a));
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j++) {
        rec(`Pass ${i + 1}: compare ${a[j]} and ${a[j + 1]}.`, bars(a, doneMap(done, { [j]: "cmp", [j + 1]: "cmp" })));
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true;
          rec(`${a[j + 1]} > ${a[j]}, so swap them.`, bars(a, doneMap(done, { [j]: "swp", [j + 1]: "swp" })));
        }
      }
      done.add(n - 1 - i);
      rec(`End of pass ${i + 1}: the largest remaining value bubbled up to index ${n - 1 - i}.`, bars(a, doneMap(done)));
      if (!swapped) { for (let k = 0; k < n; k++) done.add(k); rec("No swaps in this pass, so the array is already sorted. Stop early.", bars(a, doneMap(done))); return; }
    }
    done.add(0);
    rec("Sorted!", bars(a, doneMap(done)));
  }));

  // ---------- Selection sort ----------
  register("selection", sortViz((a, rec) => {
    const n = a.length, done = new Set();
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      rec(`Find the smallest value in indexes ${i}..${n - 1}. Start with ${a[i]}.`, bars(a, doneMap(done, { [i]: "piv" })));
      for (let j = i + 1; j < n; j++) {
        rec(`Is ${a[j]} smaller than the current minimum ${a[min]}?`, bars(a, doneMap(done, { [min]: "piv", [j]: "cmp" })));
        if (a[j] < a[min]) { min = j; rec(`Yes, the new minimum is ${a[min]}.`, bars(a, doneMap(done, { [min]: "piv" }))); }
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        rec(`Swap the minimum ${a[i]} into index ${i}.`, bars(a, doneMap(done, { [i]: "swp", [min]: "swp" })));
      } else rec(`${a[i]} is already the smallest. No swap needed.`, bars(a, doneMap(done, { [i]: "piv" })));
      done.add(i);
    }
    done.add(n - 1);
    rec("Sorted!", bars(a, doneMap(done)));
  }));

  // ---------- Insertion sort ----------
  register("insertion", sortViz((a, rec) => {
    const n = a.length;
    rec("Index 0 on its own is a sorted part. Insert each next value into the sorted part.", bars(a, {}, { range: [0, 0] }));
    for (let i = 1; i < n; i++) {
      let j = i;
      rec(`Take ${a[i]} and slide it left into place.`, bars(a, { [i]: "piv" }, { range: [0, i - 1] }));
      while (j > 0) {
        rec(`Compare ${a[j]} with ${a[j - 1]}.`, bars(a, { [j]: "piv", [j - 1]: "cmp" }, { range: [0, i] }));
        if (a[j - 1] <= a[j]) break;
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        rec(`${a[j]} is bigger, so shift it right.`, bars(a, { [j - 1]: "piv", [j]: "swp" }, { range: [0, i] }));
        j--;
      }
      rec(`${a[j]} is in place. Indexes 0..${i} are sorted.`, bars(a, { [j]: "done" }, { range: [0, i] }));
    }
    rec("Sorted!", bars(a, doneMap(a.map((_, k) => k))));
  }));

  // ---------- Shellsort ----------
  register("shell", sortViz((a, rec) => {
    const n = a.length;
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      rec(`Gap = ${gap}: insertion sort on items that are ${gap} apart.`, bars(a));
      for (let i = gap; i < n; i++) {
        let j = i;
        while (j >= gap) {
          rec(`Compare index ${j - gap} (${a[j - gap]}) and ${j} (${a[j]}), gap ${gap}.`, bars(a, { [j]: "piv", [j - gap]: "cmp" }));
          if (a[j - gap] <= a[j]) break;
          [a[j - gap], a[j]] = [a[j], a[j - gap]];
          rec(`Swap them.`, bars(a, { [j]: "swp", [j - gap]: "swp" }));
          j -= gap;
        }
      }
    }
    rec("Gap 1 pass finished, so the array is sorted!", bars(a, doneMap(a.map((_, k) => k))));
  }, { n: 14 }));

  // ---------- Merge sort ----------
  register("merge", sortViz((a, rec) => {
    const aux = a.map(() => null);
    const auxRow = () => ({ type: "rows", rows: [{ label: "temp", cells: aux.map((x) => (x === null ? { t: "", cls: "empty" } : { t: x, cls: "acc" })) }] });
    function sort(lo, hi, depth) {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      rec(`Split [${lo}..${hi}] into [${lo}..${mid}] and [${mid + 1}..${hi}].`, bars(a, {}, { range: [lo, hi] }), auxRow());
      sort(lo, mid, depth + 1);
      sort(mid + 1, hi, depth + 1);
      let i = lo, j = mid + 1, k = lo;
      rec(`Merge the two sorted halves of [${lo}..${hi}].`, bars(a, {}, { range: [lo, hi] }), auxRow());
      while (i <= mid && j <= hi) {
        rec(`Compare ${a[i]} and ${a[j]}. Copy the smaller one to temp.`, bars(a, { [i]: "cmp", [j]: "cmp" }, { range: [lo, hi] }), auxRow());
        aux[k++] = a[i] <= a[j] ? a[i++] : a[j++];
      }
      while (i <= mid) aux[k++] = a[i++];
      while (j <= hi) aux[k++] = a[j++];
      rec(`Copy the rest. temp now holds [${lo}..${hi}] in order.`, bars(a, {}, { range: [lo, hi] }), auxRow());
      for (let t = lo; t <= hi; t++) { a[t] = aux[t]; aux[t] = null; }
      const c = {}; for (let t = lo; t <= hi; t++) c[t] = "swp";
      rec(`Write temp back into the array.`, bars(a, c, { range: [lo, hi] }), auxRow());
    }
    rec("Merge sort: keep splitting in half, then merge sorted halves.", bars(a), auxRow());
    sort(0, a.length - 1, 0);
    rec("Sorted!", bars(a, doneMap(a.map((_, k) => k))), auxRow());
  }));

  // ---------- Quick sort (Lomuto) ----------
  register("quick", sortViz((a, rec) => {
    const done = new Set();
    function qs(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) { done.add(lo); return; }
      const pivot = a[hi];
      rec(`Partition [${lo}..${hi}] around pivot ${pivot} (last item).`, bars(a, doneMap(done, { [hi]: "piv" }), { range: [lo, hi] }));
      let i = lo;
      for (let j = lo; j < hi; j++) {
        rec(`Is ${a[j]} < ${pivot}?`, bars(a, doneMap(done, { [hi]: "piv", [j]: "cmp" }), { range: [lo, hi], marks: { [i]: "i", [j]: i === j ? "i,j" : "j" } }));
        if (a[j] < pivot) {
          [a[i], a[j]] = [a[j], a[i]];
          if (i !== j) rec(`Yes, swap it into the "smaller" side at index ${i}.`, bars(a, doneMap(done, { [hi]: "piv", [i]: "swp", [j]: "swp" }), { range: [lo, hi] }));
          i++;
        }
      }
      [a[i], a[hi]] = [a[hi], a[i]];
      done.add(i);
      rec(`Put pivot ${pivot} at index ${i}. Smaller values are left, bigger are right.`, bars(a, doneMap(done, { [i]: "piv" }), { range: [lo, hi] }));
      qs(lo, i - 1); qs(i + 1, hi);
    }
    qs(0, a.length - 1);
    rec("Sorted!", bars(a, doneMap(a.map((_, k) => k))));
  }));

  // ---------- Counting sort ----------
  register("counting", sortViz((a, rec) => {
    const max = Math.max(...a), count = new Array(max + 1).fill(0);
    const cRow = (hl) => ({ type: "rows", rows: [{ label: "count", cells: count.map((c, k) => ({ t: c, sub: k, cls: k === hl ? "hl" : "" })) }] });
    rec(`Make a count array with a slot for each value 0..${max}.`, bars(a), cRow());
    a.forEach((x, k) => { count[x]++; rec(`Count ${x}: count[${x}] = ${count[x]}.`, bars(a, { [k]: "cmp" }), cRow(x)); });
    const out = [];
    for (let v = 0; v <= max; v++) {
      if (!count[v]) continue;
      for (let c = count[v]; c > 0; c--) out.push(v);
      count[v] = 0;
      const shown = out.concat(a.slice(out.length).map(() => 0));
      rec(`Write ${v} into the output ${out.filter((x) => x === v).length} time(s).`, bars(shown, doneMap(out.map((_, k) => k))), cRow(v));
    }
    rec("Sorted without comparing any two items!", bars(out, doneMap(out.map((_, k) => k))), cRow(-1));
  }, { n: 12, lo: 0, hi: 9, note: "Counting sort works on small whole numbers (0–9 here)." }));

  // ---------- Bucket sort ----------
  register("bucket", sortViz((a, rec) => {
    const B = 5, buckets = Array.from({ length: B }, () => []);
    const bRows = (hl) => ({ type: "rows", rows: buckets.map((b, k) => ({ label: `${k * 20}–${k * 20 + 19}`, cells: b.length ? b.map((x) => ({ t: x, cls: k === hl ? "hl" : "" })) : [{ t: "", cls: "empty" }] })) });
    rec("Spread values into 5 buckets by range: 0–19, 20–39, …", bars(a), bRows());
    a.forEach((x, k) => { const b = Math.min(B - 1, Math.floor(x / 20)); buckets[b].push(x); rec(`${x} goes into bucket ${b}.`, bars(a, { [k]: "cmp" }), bRows(b)); });
    buckets.forEach((b, k) => { if (b.length > 1) { b.sort((p, q) => p - q); rec(`Sort bucket ${k} on its own (it's small).`, bars(a), bRows(k)); } });
    const out = buckets.flat();
    rec("Join the buckets in order: done!", bars(out, doneMap(out.map((_, k) => k))), bRows());
  }, { lo: 0, hi: 99 }));

  // ---------- Radix sort (LSD, base 10) ----------
  register("radix", sortViz((a, rec) => {
    const max = Math.max(...a);
    const buckets = Array.from({ length: 10 }, () => []);
    const bRows = (hl) => ({ type: "rows", rows: buckets.map((b, k) => ({ label: `digit ${k}`, cells: b.length ? b.map((x) => ({ t: x, cls: k === hl ? "hl" : "" })) : [{ t: "", cls: "empty" }] })), rowGap: 8 });
    for (let exp = 1, pass = 1; Math.floor(max / exp) > 0; exp *= 10, pass++) {
      const place = exp === 1 ? "ones" : exp === 10 ? "tens" : "hundreds";
      rec(`Pass ${pass}: group by the ${place} digit.`, bars(a), bRows());
      a.forEach((x, k) => { const d = Math.floor(x / exp) % 10; buckets[d].push(x); rec(`${x}: ${place} digit is ${d}.`, bars(a, { [k]: "cmp" }), bRows(d)); });
      a = buckets.flat();
      rec(`Collect buckets 0→9 in order. Now sorted by the ${place} digit.`, bars(a), bRows());
      buckets.forEach((b) => (b.length = 0));
    }
    rec("Sorted!", bars(a, doneMap(a.map((_, k) => k))), bRows());
  }, { n: 10, lo: 1, hi: 999 }));

  // ---------- Intro to sorting: compare algorithms ----------
  register("sortstats", (el, { createViz }) => {
    const v = createViz(el);
    const inp = v.input("numbers", H.rand(10).join(", "), "text", "wide");
    v.button("Random", () => { inp.value = H.rand(10).join(", "); run(); });
    v.button("Nearly sorted", () => { const a = H.rand(10).sort((x, y) => x - y); [a[2], a[3]] = [a[3], a[2]]; inp.value = a.join(", "); run(); });
    v.button("Reversed", () => { inp.value = H.rand(10).sort((x, y) => y - x).join(", "); run(); });
    v.button("Compare ▶", run, "primary");
    function count(a, alg) {
      a = a.slice(); let c = 0, s = 0; const n = a.length;
      if (alg === "bubble") for (let i = 0; i < n - 1; i++) { let sw = false; for (let j = 0; j < n - 1 - i; j++) { c++; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; s++; sw = true; } } if (!sw) break; }
      if (alg === "selection") for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) { c++; if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; s++; } }
      if (alg === "insertion") for (let i = 1; i < n; i++) { let j = i; while (j > 0) { c++; if (a[j - 1] <= a[j]) break; [a[j - 1], a[j]] = [a[j], a[j - 1]]; s++; j--; } }
      return [c, s];
    }
    function run() {
      const a = H.parseNums(inp.value, 30);
      const algs = ["bubble", "selection", "insertion"], r = algs.map((x) => count(a, x));
      v.still({
        msg: `Same input, three algorithms. Try "Nearly sorted": insertion sort barely works, but selection sort always does the same number of comparisons.`,
        parts: [
          { type: "text", text: "Input" }, bars(a),
          { type: "text", text: "Comparisons" }, { type: "bars", arr: r.map((x) => x[0]), labels: r.map((x, k) => `${algs[k]}: ${x[0]}`), height: 90 },
          { type: "text", text: "Swaps" }, { type: "bars", arr: r.map((x) => x[1]), labels: r.map((x, k) => `${algs[k]}: ${x[1]}`), height: 90, cls: { 0: "swp", 1: "swp", 2: "swp" } },
        ],
      });
    }
    run();
  });

  // ---------- Sorting strings ----------
  register("stringsort", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["comparing", "var(--hl)"], ["moving", "var(--bad)"], ["sorted part", "var(--good)"]] });
    const inp = v.input("words", "pear, Apple, banana, apple, cherry, Banana, fig", "text", "wide");
    const mode = v.select([["ord", "Ordinal (A–Z before a–z)"], ["ci", "Ignore case"]], "ord", "Compare:");
    v.button("Sort ▶", run, "primary");
    const cmp = (x, y) => {
      if (mode.value === "ci") { const p = x.toLowerCase(), q = y.toLowerCase(); return p < q ? -1 : p > q ? 1 : 0; }
      return x < y ? -1 : x > y ? 1 : 0;
    };
    const row = (a, c = {}) => ({ type: "rows", rows: [{ cells: a.map((w, k) => ({ t: w, cls: c[k] || "", sub: k })) }] });
    function run() {
      const a = H.parseWords(inp.value, 10), rec = recorder();
      rec("Insertion sort using compareTo / CompareTo. Strings compare character by character.", row(a));
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
          const r = cmp(a[j - 1], a[j]);
          const why = firstDiff(a[j - 1], a[j]);
          rec(`"${a[j - 1]}".compareTo("${a[j]}") = ${r > 0 ? "positive" : r < 0 ? "negative" : "0"}. ${why}`, row(a, { [j - 1]: "hl", [j]: "hl" }));
          if (r <= 0) break;
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          rec(`Positive, so "${a[j]}" moves after "${a[j - 1]}".`, row(a, { [j - 1]: "bad", [j]: "bad" }));
          j--;
        }
      }
      const all = {}; a.forEach((_, k) => (all[k] = "good"));
      rec("Sorted!", row(a, all));
      v.setFrames(rec.frames);
    }
    function firstDiff(x, y) {
      const X = mode.value === "ci" ? x.toLowerCase() : x, Y = mode.value === "ci" ? y.toLowerCase() : y;
      for (let k = 0; k < Math.min(X.length, Y.length); k++) if (X[k] !== Y[k]) return `First difference at position ${k}: '${X[k]}' (${X.charCodeAt(k)}) vs '${Y[k]}' (${Y.charCodeAt(k)}).`;
      return X.length === Y.length ? "They are equal." : "One is a prefix of the other, so the shorter one comes first.";
    }
    v.still({ msg: "Press Sort. Try switching the comparison mode and see where 'Apple' ends up.", parts: [row(H.parseWords(inp.value, 10))] });
  });

  // ---------- Keyed comparison (records by key, stability) ----------
  const PEOPLE = [["Maya", 17, "B"], ["Leo", 15, "A"], ["Ava", 17, "A"], ["Kai", 16, "C"], ["Zoe", 15, "B"], ["Eli", 16, "A"], ["Ivy", 17, "C"]];
  register("keyed", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["comparing", "var(--hl)"], ["moving", "var(--bad)"]] });
    const key = v.select([["name", "name"], ["age", "age"], ["grade", "grade"]], "age", "Sort by key:");
    v.button("Sort ▶", run, "primary");
    v.button("Reset", reset);
    let data = PEOPLE.map((p, k) => ({ name: p[0], age: p[1], grade: p[2], id: k }));
    const row = (a, c = {}) => ({ type: "rows", rows: [{ cells: a.map((p, k) => ({ t: `${p.name} ${p.age} ${p.grade}`, cls: c[k] || "", sub: k === 0 ? "" : "" })) }], cellW: 96 });
    const K = (p) => p[key.value];
    function reset() { data = PEOPLE.map((p, k) => ({ name: p[0], age: p[1], grade: p[2], id: k })); v.still({ msg: "Each record has several fields. Pick one as the key.", parts: [row(data)] }); }
    function run() {
      const a = data, rec = recorder();
      rec(`Stable insertion sort by <b>${key.value}</b>. Only the key is compared; the whole record moves.`, row(a));
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
          rec(`Compare keys ${K(a[j - 1])} and ${K(a[j])}.`, row(a, { [j - 1]: "hl", [j]: "hl" }));
          if (!(K(a[j - 1]) > K(a[j]))) break;
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          rec(`Move ${a[j - 1].name} before ${a[j].name}.`, row(a, { [j - 1]: "bad", [j]: "bad" }));
          j--;
        }
      }
      rec(`Sorted by ${key.value}. Records with equal keys kept their previous order: that's what <b>stable</b> means. Sort by grade, then by age, to see it.`, row(a));
      v.setFrames(rec.frames);
    }
    reset();
  });

  // ---------- Keyed non-comparative (counting sort by key) ----------
  register("keyedcount", (el, { createViz, recorder }) => {
    const v = createViz(el);
    v.button("Sort by grade ▶", run, "primary");
    const recs = PEOPLE.map((p) => ({ name: p[0], grade: p[2] }));
    const G = ["A", "B", "C"];
    const t = (p) => `${p.name}:${p.grade}`;
    function run() {
      const rec = recorder(), count = [0, 0, 0], out = new Array(recs.length).fill(null);
      const cRow = (hl) => ({ label: "count", cells: count.map((c, k) => ({ t: c, sub: G[k], cls: k === hl ? "hl" : "" })) });
      const inRow = (hl) => ({ label: "input", cells: recs.map((p, k) => ({ t: t(p), cls: k === hl ? "hl" : "" })) });
      const outRow = (hl) => ({ label: "output", cells: out.map((p, k) => (p ? { t: t(p), cls: k === hl ? "good" : "" } : { t: "", cls: "empty" })) });
      const P = (a, b, c) => ({ type: "rows", rows: [inRow(a), cRow(b), outRow(c)], cellW: 70 });
      rec("Counting sort by key: the key (grade) picks a slot. No two records are ever compared.", P());
      recs.forEach((p, k) => { count[G.indexOf(p.grade)]++; rec(`Count ${p.name}'s grade ${p.grade}.`, P(k, G.indexOf(p.grade))); });
      for (let k = 1; k < 3; k++) { count[k] += count[k - 1]; rec(`Prefix sum: count[${G[k]}] = ${count[k]}. That's where ${G[k]} records end.`, P(-1, k)); }
      for (let k = recs.length - 1; k >= 0; k--) {
        const g = G.indexOf(recs[k].grade), pos = --count[g];
        out[pos] = recs[k];
        rec(`Going backwards keeps it stable: put ${recs[k].name} at index ${pos}.`, P(k, g, pos));
      }
      rec("Done: grouped by grade, original order kept within each grade.", P());
      v.setFrames(rec.frames);
    }
    v.still({ msg: "Press the button to sort these records by grade.", parts: [{ type: "rows", rows: [{ label: "input", cells: recs.map((p) => ({ t: t(p) })) }], cellW: 70 }] });
  });

  // ---------- Review of arrays: dynamic array ----------
  register("dynarray", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["just changed", "var(--hl)"], ["unused capacity", "var(--line)"]] });
    let data = [12, 7, 30], cap = 4;
    const val = v.input("value", "42", "number");
    const idx = v.input("index", "1", "number");
    v.button("Add (end)", () => op("add"), "primary");
    v.button("Insert at index", () => op("insert"));
    v.button("Remove at index", () => op("remove"));
    v.button("Get", () => op("get"));
    const P = (hl = {}, extra) => {
      const cells = [];
      for (let k = 0; k < cap; k++) cells.push(k < data.length ? { t: data[k], sub: k, cls: hl[k] || "" } : { t: "", sub: k, cls: "empty" });
      const rows = [{ label: `capacity ${cap}`, cells }];
      if (extra) rows.push(extra);
      return { type: "rows", rows };
    };
    function op(kind) {
      const rec = recorder(), x = H.num(val), i = H.num(idx);
      if (kind === "add" || kind === "insert") {
        if (x === null) return v.still({ msg: "Type a value first.", parts: [P()] });
        const at = kind === "add" ? data.length : i;
        if (at === null || at < 0 || at > data.length) return v.still({ msg: `Index must be between 0 and ${data.length}.`, parts: [P()] });
        if (data.length === cap) {
          const old = cap; cap *= 2;
          rec(`The array is full (size ${data.length} = capacity ${old}). Make a new array twice as big: ${cap}.`, P());
          rec(`Copy all ${data.length} items into the new array. This is O(n), but it happens rarely, so adding is still O(1) on average.`, P(Object.fromEntries(data.map((_, k) => [k, "acc"]))));
        }
        data.push(null);
        for (let k = data.length - 1; k > at; k--) { data[k] = data[k - 1]; rec(`Shift index ${k - 1} right to make room.`, P({ [k]: "hl" })); }
        data[at] = x;
        rec(`Put ${x} at index ${at}. Size is now ${data.length}.`, P({ [at]: "good" }));
      } else if (kind === "remove") {
        if (i === null || i < 0 || i >= data.length) return v.still({ msg: `Index must be between 0 and ${data.length - 1}.`, parts: [P()] });
        const gone = data[i];
        rec(`Remove ${gone} at index ${i}.`, P({ [i]: "bad" }));
        for (let k = i; k < data.length - 1; k++) { data[k] = data[k + 1]; rec(`Shift index ${k + 1} left to fill the gap.`, P({ [k]: "hl" })); }
        data.pop();
        rec(`Done. Size is now ${data.length}.`, P());
      } else {
        if (i === null || i < 0 || i >= data.length) return v.still({ msg: `Index must be between 0 and ${data.length - 1}.`, parts: [P()] });
        rec(`get(${i}) jumps straight to address start + ${i} × size. No loop: O(1).`, P({ [i]: "good" }));
      }
      v.setFrames(rec.frames);
    }
    v.still({ msg: "A dynamic array (like ArrayList / List&lt;T&gt;) keeps spare capacity and grows by doubling.", parts: [P()] });
  });

  // ---------- Why data structures: search race ----------
  register("searchrace", (el, { createViz, recorder }) => {
    const v = createViz(el, { legend: [["checking", "var(--hl)"], ["found", "var(--good)"], ["ruled out", "var(--line)"]] });
    let arr = [];
    const target = v.input("find", "", "number");
    v.button("Linear search", () => run("linear"));
    v.button("Binary search", () => run("binary"), "primary");
    v.button("Hash lookup", () => run("hash"));
    v.button("New numbers", () => { gen(); show(); });
    function gen() { const s = new Set(); while (s.size < 16) s.add(1 + Math.floor(Math.random() * 99)); arr = [...s].sort((a, b) => a - b); target.value = arr[11]; }
    const row = (c = {}) => ({ type: "rows", rows: [{ cells: arr.map((x, k) => ({ t: x, sub: k, cls: c[k] || "" })) }] });
    function show() { v.still({ msg: "16 sorted numbers. How many steps does each approach need?", parts: [row()] }); }
    function run(kind) {
      const t = H.num(target), rec = recorder();
      if (kind === "linear") {
        for (let k = 0; k < arr.length; k++) {
          const c = {}; for (let q = 0; q < k; q++) c[q] = "dim"; c[k] = arr[k] === t ? "good" : "hl";
          rec(`Step ${k + 1}: is arr[${k}] = ${arr[k]} the target ${t}?`, row(c));
          if (arr[k] === t) { rec(`Found after ${k + 1} steps. With a million items this could take a million steps.`, row(c)); break; }
          if (k === arr.length - 1) rec(`Not found after ${arr.length} steps.`, row(c));
        }
      } else if (kind === "binary") {
        let lo = 0, hi = arr.length - 1, steps = 0;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1; steps++;
          const c = {}; arr.forEach((_, k) => { if (k < lo || k > hi) c[k] = "dim"; }); c[mid] = arr[mid] === t ? "good" : "hl";
          rec(`Step ${steps}: check the middle, arr[${mid}] = ${arr[mid]}.`, row(c));
          if (arr[mid] === t) { rec(`Found in ${steps} steps. Each step throws away half, so a million items take only ~20 steps.`, row(c)); break; }
          if (arr[mid] < t) lo = mid + 1; else hi = mid - 1;
          if (lo > hi) rec(`Not found after ${steps} steps.`, row(c));
        }
      } else {
        const k = arr.indexOf(t);
        rec(`A hash table computes where ${t} would be stored and looks there directly.`, row());
        rec(k >= 0 ? `Found in 1 step, no matter how many items there are.` : `Not there: still just 1 step.`, row(k >= 0 ? { [k]: "good" } : {}));
      }
      v.setFrames(rec.frames);
    }
    gen(); show();
  });
})();
