/* Lessons, part C: Advanced Concepts → Appendix */
window.CURRICULUM.push(

{ id: "advanced-concepts", title: "Advanced Concepts", summary: "Hashing, caching, compression, and other tools that power real software.",
  body: `<p>These structures show up inside databases, browsers, compilers and operating systems. Each one solves a specific problem very well.</p>`,
  children: [
  { id: "deque", title: "Deque", code: "CircularDeque", viz: "deque",
    summary: "A double-ended queue: add and remove at both ends in O(1).",
    body: `
<p>A <b>deque</b> (said "deck") combines a stack and a queue: you can push and pop at <b>both</b> the front and the back. It's built on a circular array with a <code>head</code> index that can move backward, wrapping around with <code>(head − 1 + capacity) % capacity</code>.</p>
<h2>Uses</h2>
<ul><li>As a <b>stack or a queue</b>. Java's docs recommend <code>ArrayDeque</code> over the old <code>Stack</code> class.</li>
<li><b>Sliding-window</b> problems, like the maximum of every window of k numbers in O(n).</li>
<li><b>Undo with a limit:</b> push new actions at one end, and drop the oldest from the other.</li>
<li><b>Work stealing</b> in thread pools: a worker takes from its own end, others steal from the far end.</li></ul>`,
    cx: { head: ["Operation", "Time"], rows: [["add first / add last", "O(1) amortized"], ["remove first / remove last", "O(1)"], ["peek either end", "O(1)"], ["get(i)", "O(1)"]] } },

  { id: "hash-map", title: "Hash Map", code: "ChainedHashMap", viz: "hashmap",
    summary: "Turn a key into an array index with a hash function. Average O(1) lookups.",
    body: `
<h2>The idea</h2>
<p>A <b>hash function</b> turns a key (like "cat") into a number. Take it modulo the array size to get a <b>bucket</b> index, and store the key-value pair there. To look a key up, hash it again and go straight to that bucket.</p>
<h2>Collisions</h2>
<p>Different keys can land in the same bucket. This implementation uses <b>separate chaining</b>: each bucket holds a small linked list of entries. (The other approach, <b>open addressing</b>, tries the next free slot instead.)</p>
<h2>Load factor and resizing</h2>
<p>Load factor = entries ÷ buckets. When it passes about 0.75, chains get long, so the map <b>doubles its buckets and rehashes</b> every entry. Like a dynamic array, that keeps operations O(1) on average.</p>
<h2>Keys need hashCode and equals</h2>
<p>A key's <code>hashCode()</code> / <code>GetHashCode()</code> picks the bucket, and <code>equals()</code> / <code>Equals()</code> finds the exact entry. If two objects are equal, they <b>must</b> have the same hash code, or the map will lose them. See the <i>Keys</i> lesson.</p>`,
    cx: { head: ["Operation", "Average", "Worst (all collide)"], rows: [["put", "O(1)", "O(n)"], ["get", "O(1)", "O(n)"], ["remove", "O(1)", "O(n)"]] } },

  { id: "keyed-comparison", title: "Keyed Comparison", code: "KeyedComparison", viz: "keyed",
    summary: "Sort whole records by one field, the key, and why stable sorts matter.",
    body: `
<p>Real data is rarely bare numbers. You sort <b>students by grade</b> or <b>products by price</b>. The field you sort by is the <b>key</b>, and the rest of the record just comes along.</p>
<h2>Ways to provide the key</h2>
<ul><li>Java: <code>Comparator.comparing(Student::getAge)</code>, chained with <code>.thenComparing(...)</code>.</li>
<li>C#: <code>list.OrderBy(s =&gt; s.Age).ThenBy(s =&gt; s.Name)</code>, or a custom <code>IComparer&lt;T&gt;</code>.</li></ul>
<h2>Stability</h2>
<p>A <b>stable</b> sort keeps records with equal keys in their original order. That lets you sort by several keys: sort by name first, then stably by grade, and students with the same grade stay alphabetical. In the visualizer, sort by grade, then by age, and watch the ties.</p>
<p>The next two lessons look at two more key-based sorts: Shellsort, and counting sort on keys.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["Sort n records by a key", "O(n log n)"], ["Compare by k keys", "O(k) per comparison"]] } },

  { id: "shellsort", title: "Shellsort", code: "ShellSort", viz: "shell",
    summary: "Insertion sort on items far apart first, then closer, then neighbours.",
    body: `
<p>Insertion sort is slow because items only move one step at a time. <b>Shellsort</b> fixes that by first running insertion sort on items that are <b>far apart</b> (a big gap), so far-off items jump quickly toward their place. Then it shrinks the gap and repeats. The last pass, with gap 1, is plain insertion sort on an array that's already nearly sorted, which is fast.</p>
<h2>Gap sequences</h2>
<p>The speed depends on the gaps. Halving (n/2, n/4, …, 1) is simple but can be O(n²). Better sequences like Knuth's (1, 4, 13, 40, …) or Ciura's (1, 4, 10, 23, 57, 132, …) run much faster in practice.</p>
<p>Shellsort is in-place, uses almost no extra memory, and has very little code, so it's popular in embedded systems. It is <b>not stable</b>.</p>`,
    cx: { head: ["Gaps", "Worst time"], rows: [["n/2, n/4, …", "O(n²)"], ["Knuth (3k + 1)", "O(n^1.5)"], ["Best known sequences", "about O(n^(4/3))"]] }, cxNote: "In-place (O(1) space), not stable." },

  { id: "keyed-non-comparative-sorts", title: "Keyed Non-Comparative Sorts", code: "KeyedCountingSort", viz: "keyedcount",
    summary: "Stable counting sort on records, using prefix sums.",
    body: `
<p>Simple counting sort just rewrites numbers. To sort <b>records</b> by a small integer key (grade A/B/C, age, department ID), we need to move whole records and keep the sort <b>stable</b>.</p>
<h2>The stable version</h2>
<ol><li>Count how many records have each key.</li>
<li>Turn counts into <b>prefix sums</b>: <code>count[k]</code> becomes the position just after the last record with key k.</li>
<li>Walk the input <b>backwards</b>. For each record, decrement <code>count[key]</code> and place the record at that index.</li></ol>
<p>Going backwards is what keeps it stable: the last record with a given key goes into the last slot for that key.</p>
<p>This is exactly the per-digit step inside radix sort, and it's how you sort millions of records by a small key in linear time.</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["All cases", "O(n + k)", "O(n + k)"]] } },

  { id: "union-find", title: "Union Find", code: "UnionFind", viz: "unionfind",
    summary: "Track groups that merge over time. Almost O(1) per operation.",
    body: `
<p><b>Union-Find</b> (or disjoint-set union) keeps track of items split into groups, and answers "are these two in the same group?" Each group is a tree stored in a <code>parent</code> array. The root of the tree names the group.</p>
<ul><li><b>find(x):</b> follow parents up to the root.</li>
<li><b>union(a, b):</b> find both roots, and if they differ, attach one under the other.</li></ul>
<h2>Two tricks make it fast</h2>
<ol><li><b>Union by size:</b> attach the smaller tree under the bigger one, so trees stay shallow.</li>
<li><b>Path compression:</b> during find, point every node on the path straight at the root.</li></ol>
<p>With both, each operation is <b>O(α(n))</b> amortized. α is the inverse Ackermann function, which is under 5 for any n that fits in the universe, so effectively constant.</p>
<p>Used for Kruskal's minimum spanning tree, finding connected groups in a network, image segmentation, and "are these accounts linked?" questions.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["find", "O(α(n)) amortized"], ["union", "O(α(n)) amortized"], ["connected?", "O(α(n)) amortized"]] } },

  { id: "bloom-filter", title: "Bloom Filter", code: "BloomFilter", viz: "bloom",
    summary: "A tiny bit array that says \"definitely not\" or \"probably yes\".",
    body: `
<p>A <b>Bloom filter</b> answers "have I seen this before?" using very little memory. It doesn't store the items at all, just an array of bits.</p>
<ul><li><b>Add:</b> run the item through <i>k</i> different hash functions and set those k bits to 1.</li>
<li><b>Check:</b> hash it the same way. If <b>any</b> of those bits is 0, the item was <b>definitely never added</b>. If all are 1, it was <b>probably</b> added.</li></ul>
<h2>False positives, never false negatives</h2>
<p>Bits are shared, so other items may have set all of a new item's bits by coincidence. That's a <b>false positive</b>. It can never say "no" to something you did add. Bigger arrays and the right number of hashes keep the false-positive rate low: about 10 bits per item gives roughly 1%.</p>
<p>Databases use Bloom filters to skip disk reads for keys that don't exist. Browsers have used them to check URLs against malware lists, and caches use them to avoid storing one-hit wonders. You can't remove items from a basic Bloom filter.</p>`,
    cx: { head: ["Operation", "Time", "Space"], rows: [["add", "O(k)", ""], ["might contain", "O(k)", ""], ["total", "", "O(m) bits"]] }, cxNote: "k = number of hash functions, m = number of bits." },

  { id: "lru-cache", title: "LRU Cache", code: "LRUCache", viz: "lru",
    summary: "Keep the most recently used items. When full, throw out the least recently used one.",
    body: `
<p>A <b>cache</b> keeps a limited number of results so you don't recompute or re-download them. When it's full, something must go. <b>LRU (least recently used)</b> evicts whatever hasn't been touched for the longest time.</p>
<h2>The design: two structures working together</h2>
<ul><li>A <b>hash map</b> from key to node, which finds any entry in O(1).</li>
<li>A <b>doubly linked list</b> in recency order. The most recent is at the front, the least recent at the back. Moving a node to the front, or removing the back, is O(1).</li></ul>
<h2>Operations</h2>
<ul><li><b>get(key):</b> look it up in the map. On a hit, move the node to the front.</li>
<li><b>put(key, value):</b> update and move to the front, or insert at the front. If over capacity, remove the back node and its map entry.</li></ul>
<p>Java's <code>LinkedHashMap</code> can do this in a few lines (the code shows how), but building it yourself is a classic interview question.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["get", "O(1)"], ["put", "O(1)"], ["evict", "O(1)"]] } },

  { id: "huffman-coding", title: "Huffman Coding", code: "HuffmanCoding", viz: "huffman",
    summary: "Compress text by giving common characters short codes and rare ones long codes.",
    body: `
<p>Normally every character takes 8 bits. <b>Huffman coding</b> gives frequent characters short bit codes and rare ones long codes, so the total is smaller. It's part of ZIP, PNG and JPEG compression.</p>
<h2>Building the tree</h2>
<ol><li>Count each character's frequency. Each character starts as a one-node tree.</li>
<li>Put all trees in a <b>priority queue</b> (min-heap) by frequency.</li>
<li>Take the two smallest, and join them under a new parent whose weight is their sum. Put it back.</li>
<li>Repeat until one tree remains.</li></ol>
<h2>Reading the codes</h2>
<p>Going left adds a 0, going right adds a 1. A character's code is its path from the root. Because characters live only at leaves, no code is the beginning of another (a <b>prefix-free code</b>). That's what lets the decoder read a stream of bits without separators.</p>`,
    cx: { head: ["Step", "Time"], rows: [["Count frequencies", "O(n)"], ["Build tree (k distinct chars)", "O(k log k)"], ["Encode / decode", "O(n)"]] } },

  { id: "rpn-and-shunting-yard", title: "RPN and Shunting-Yard", code: "ShuntingYard", viz: "rpn",
    summary: "Turn 3 + 4 × 2 into 3 4 2 × + with a stack, then evaluate it with another stack.",
    body: `
<p>We write math in <b>infix</b> form (<code>3 + 4 * 2</code>), which needs precedence rules and parentheses. <b>Reverse Polish Notation (RPN)</b>, or postfix, puts operators after their operands: <code>3 4 2 * +</code>. RPN needs no parentheses and is trivial for a computer to evaluate.</p>
<h2>Shunting-yard (infix → RPN)</h2>
<p>Edsger Dijkstra's algorithm, named after a railway yard:</p>
<ul><li><b>Number:</b> send it to the output.</li>
<li><b>Operator:</b> first pop operators with higher precedence (or equal, if left-associative) from the stack to the output, then push this one.</li>
<li><b>"("</b>: push. <b>")"</b>: pop to the output until the matching "(".</li>
<li>At the end, pop everything left on the stack to the output.</li></ul>
<h2>Evaluating RPN</h2>
<p>Push numbers. When you see an operator, pop two numbers, apply it, and push the result. The last number left is the answer.</p>
<p>Compilers, calculators and spreadsheet formula engines all work this way.</p>`,
    cx: { head: ["Step", "Time", "Space"], rows: [["Convert (shunting-yard)", "O(n)", "O(n)"], ["Evaluate RPN", "O(n)", "O(n)"]] } },
  ] },

{ id: "advanced-self-balancing-trees", title: "Advanced Self-Balancing Trees", summary: "The trees inside real databases, file systems and standard libraries.",
  body: `<p>AVL trees are strict about balance. The trees here make different trade-offs: fewer rotations (red-black), wider nodes for disks (B-trees), and hybrid string storage (burst tries).</p>`,
  children: [
  { id: "burst-trie", title: "Burst-Trie", code: "BurstTrie", viz: "bursttrie",
    summary: "A trie whose leaves are small containers that burst into trie nodes when they get too full.",
    body: `
<p>A full trie uses a node per letter, which wastes memory on long, unique endings. A <b>burst trie</b> stores short <b>containers</b> (small lists or BSTs of string suffixes) at the leaves instead.</p>
<h2>How it works</h2>
<ul><li>Follow trie nodes by letter until you reach a container.</li>
<li><b>Insert</b> the rest of the string into the container.</li>
<li>If the container gets too big (over a <b>threshold</b>), <b>burst</b> it: replace it with a trie node, and split its suffixes into new containers by their next letter.</li></ul>
<p>Common prefixes end up in the fast trie part, and rare tails sit compactly in containers. Burst tries were designed for huge vocabularies, like indexing every word in a search engine. They're often faster than hash tables while keeping strings in sorted order.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["search / insert", "O(L + c)"], ["burst", "O(c)"]] }, cxNote: "L = word length, c = container threshold." },

  { id: "b-trees", title: "B-Trees", code: "BTree", viz: "btree",
    summary: "Wide, short trees with many keys per node, built for disks and databases.",
    body: `
<p>Reading from a disk is thousands of times slower than reading memory, and disks read whole <b>blocks</b> at a time. A <b>B-tree</b> packs many sorted keys into each node (one block), so the tree is very short. A B-tree holding a billion keys can be only 3 or 4 levels deep.</p>
<h2>Rules (minimum degree t)</h2>
<ul><li>Each node has between t − 1 and 2t − 1 keys (the root may have fewer).</li>
<li>A node with k keys has k + 1 children, and the keys split the children's ranges.</li>
<li><b>All leaves are at the same depth</b>, so it's perfectly balanced.</li></ul>
<h2>Inserting: split full nodes</h2>
<p>On the way down, any <b>full</b> node is split in two, and its middle key moves up into the parent. If the root splits, a new root is created. That's the only way a B-tree grows taller, so it grows from the top and stays balanced. The visualizer uses t = 2 (up to 3 keys per node, also called a 2-3-4 tree).</p>
<p>Nearly every database (MySQL, PostgreSQL, SQLite) and file system (NTFS, ext4, APFS) uses B-trees or their cousin, the B+ tree.</p>`,
    cx: { head: ["Operation", "Time", "Disk reads"], rows: [["search", "O(log n)", "O(log_t n)"], ["insert", "O(log n)", "O(log_t n)"], ["delete", "O(log n)", "O(log_t n)"]] } },

  { id: "red-black-tree", title: "Red-Black Tree", code: "RedBlackTree", viz: "rbtree",
    summary: "A BST that colors nodes red or black, and uses the colors to stay roughly balanced with few rotations.",
    body: `
<p>A <b>red-black tree</b> is a BST where each node is red or black, and these rules always hold:</p>
<ol><li>The root is black.</li>
<li>A red node can't have a red child.</li>
<li>Every path from a node down to a null leaf has the <b>same number of black nodes</b>.</li></ol>
<p>Together these guarantee the longest path is at most twice the shortest, so height ≤ 2 · log₂(n + 1).</p>
<h2>Inserting</h2>
<p>Insert like a BST and color the new node <b>red</b>. If its parent is also red, fix it:</p>
<ul><li><b>Uncle is red:</b> recolor parent and uncle black, and grandparent red. Then check again from the grandparent.</li>
<li><b>Uncle is black:</b> rotate (once or twice) and swap colors. Done.</li></ul>
<p>Red-black trees are less strictly balanced than AVL trees, so lookups can be slightly slower, but inserts and deletes do fewer rotations. That's why Java's <code>TreeMap</code> and C#'s <code>SortedDictionary</code> and <code>SortedSet</code> use them.</p>
<p>Try "Insert 1…10" in the visualizer: sorted input that would ruin a plain BST stays nicely balanced.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["search", "O(log n)"], ["insert", "O(log n)"], ["delete", "O(log n)"], ["rotations per insert", "at most 2"]] } },

  { id: "sorted-set", title: "Sorted Set", code: "OrderedSet", viz: "sortedset",
    summary: "A set with no duplicates that always iterates in order, plus range queries.",
    body: `
<p>A <b>sorted set</b> stores unique items and keeps them in order. It's built on a balanced BST: Java's <code>TreeSet</code> and C#'s <code>SortedSet&lt;T&gt;</code> both use red-black trees. Our version uses the AVL tree from earlier.</p>
<h2>What it can do that a hash set can't</h2>
<ul><li><b>Iterate in sorted order</b>, through an in-order traversal.</li>
<li><b>Min and max</b> in O(log n).</li>
<li><b>Range queries:</b> everything between 12 and 30. It skips whole subtrees that are out of range.</li>
<li><b>Floor / ceiling:</b> the biggest item ≤ x, or the smallest item ≥ x.</li></ul>
<h2>Hash set vs sorted set</h2>
<table class="cx"><thead><tr><th></th><th>HashSet</th><th>Sorted set</th></tr></thead><tbody>
<tr><td>add / contains / remove</td><td><span class="o g">O(1)</span> average</td><td><span class="o g">O(log n)</span></td></tr>
<tr><td>sorted iteration</td><td>no</td><td>yes</td></tr>
<tr><td>range, floor, ceiling</td><td>no</td><td>yes</td></tr></tbody></table>
<p>Use a hash set unless you need order.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["add / remove / contains", "O(log n)"], ["min / max", "O(log n)"], ["range query", "O(log n + k)"], ["iterate in order", "O(n)"]] }, cxNote: "k = number of results." },
  ] },

{ id: "appendix", title: "Appendix", summary: "Language features and tools that the lessons rely on.",
  body: `<p>Reference pages on the interfaces, types and tools used throughout the course, in both Java and C#.</p>`,
  children: [
  { id: "interfaces", title: "Interfaces", code: "Interfaces",
    summary: "A contract: a list of methods a class promises to have.",
    body: `
<p>An <b>interface</b> says <i>what</i> a type can do without saying <i>how</i>. A class that <b>implements</b> it promises to provide those methods.</p>
<p>This is how one algorithm can work with many structures. A method that takes a <code>List</code> works with ArrayList and LinkedList alike. Our stack lessons could share an <code>IStack&lt;T&gt;</code> interface with an array version and a linked version behind it.</p>
<h2>Why use them</h2>
<ul><li><b>Swap implementations</b> without changing the code that uses them.</li>
<li><b>Testing:</b> plug in a fake version.</li>
<li>A class can implement <b>many</b> interfaces but extend only one class.</li></ul>
<h2>Java vs C#</h2>
<p>Java uses <code>implements</code>. C# uses <code>:</code> and names interfaces with an <code>I</code> prefix (<code>IStack</code>). Both now allow <b>default methods</b>, which have a body inside the interface.</p>` },

  { id: "keys", title: "Keys", code: "Keys",
    summary: "What makes a good key for a map, set or sort: equals, hashCode, and immutability.",
    body: `
<p>A <b>key</b> identifies an item: a student ID, a username, a coordinate. Maps, sets and sorts all depend on keys behaving correctly.</p>
<h2>The rules for hash keys</h2>
<ol><li>Override <b>equals</b> and <b>hashCode</b> together (<code>Equals</code> / <code>GetHashCode</code> in C#). The default versions compare memory addresses, so two separate <code>Point(1,2)</code> objects would count as different keys.</li>
<li><b>Equal objects must have equal hash codes.</b> (Unequal objects may share one. That's just a collision.)</li>
<li><b>Don't change a key while it's in a map.</b> Its hash would change and the map couldn't find it any more. Make key types <b>immutable</b>.</li></ol>
<p>Java <code>record</code>s and C# <code>record</code>s generate correct equals and hashCode for you, which makes them perfect keys.</p>
<h2>Keys for sorting</h2>
<p>Sorted structures use <code>compareTo</code> instead. It should agree with equals: if <code>compareTo</code> returns 0, the items should be equal.</p>` },

  { id: "complexity-in-detail", title: "Complexity In Detail", code: "ComplexityExamples", viz: "growth",
    summary: "Big-O, Big-Ω, Big-Θ, best/average/worst case, amortized cost, and space complexity.",
    body: `
<h2>Three bounds</h2>
<ul><li><b>Big-O</b>, the upper bound: grows <i>no faster</i> than this.</li>
<li><b>Big-Ω (omega)</b>, the lower bound: grows <i>at least</i> this fast.</li>
<li><b>Big-Θ (theta)</b>, the tight bound: both at once. Merge sort is Θ(n log n).</li></ul>
<p>People often say "O" when they really mean Θ.</p>
<h2>Best, average, worst</h2>
<p>Insertion sort is O(n) on sorted input (best), but O(n²) on reversed input (worst). Quick sort is O(n log n) on average, but O(n²) with bad pivots. Always ask <i>which case</i>.</p>
<h2>Amortized</h2>
<p>A dynamic array's add is usually O(1), but occasionally O(n) when it resizes. Averaged over many operations, the cost is O(1) each. That's <b>amortized</b> O(1). It's a guarantee about the total, not about one call.</p>
<h2>Space complexity</h2>
<p>Memory counts too. Merge sort needs O(n) extra space, while heap sort needs O(1). Recursion uses stack space equal to its depth.</p>
<h2>Common patterns</h2>
<table class="cx"><thead><tr><th>Code shape</th><th>Complexity</th></tr></thead><tbody>
<tr><td>one loop over n</td><td><span class="o y">O(n)</span></td></tr><tr><td>two nested loops over n</td><td><span class="o r">O(n²)</span></td></tr>
<tr><td>loop where i doubles (i *= 2)</td><td><span class="o g">O(log n)</span></td></tr><tr><td>split in half + O(n) merge</td><td><span class="o y">O(n log n)</span></td></tr>
<tr><td>two recursive calls on n − 1</td><td><span class="o r">O(2ⁿ)</span></td></tr></tbody></table>` },

  { id: "value-and-reference-types", title: "Value & Reference Types", code: "ValueVsReference", viz: "valueref",
    summary: "Why changing one variable sometimes changes another.",
    body: `
<p><b>Value types</b> store the data itself: copying them copies the data. <b>Reference types</b> store an arrow (a reference) to an object on the heap: copying them copies the arrow, so both variables share one object.</p>
<table class="cx"><thead><tr><th></th><th>Java</th><th>C#</th></tr></thead><tbody>
<tr><td>Value types</td><td>primitives: <code>int</code>, <code>double</code>, <code>boolean</code>, <code>char</code></td><td>primitives <i>and</i> any <code>struct</code> (including your own)</td></tr>
<tr><td>Reference types</td><td>everything else: classes, arrays, String</td><td><code>class</code>, arrays, string, records (class)</td></tr></tbody></table>
<h2>Passing to methods</h2>
<p>Both languages pass a <b>copy</b> by default. For a reference type, the copy is of the arrow, so a method <i>can</i> change the object's fields, but reassigning the parameter doesn't affect the caller. C# also has <code>ref</code> and <code>out</code> to pass the variable itself.</p>
<h2>Why it matters for data structures</h2>
<ul><li>Linked lists and trees work because nodes hold <b>references</b> to other nodes.</li>
<li>Storing a mutable object in two collections means changing it changes it "in both".</li>
<li><code>==</code> on references compares arrows, not contents. Use <code>equals</code> / <code>Equals</code>.</li></ul>` },

  { id: "useful-types-and-interfaces", title: "Useful Types and Interfaces", summary: "The standard interfaces that let your data structures plug into the language.",
    body: `
<p>Implement these and your classes work with built-in sorts, loops, and collections.</p>
<table class="cx"><thead><tr><th>C#</th><th>Java equivalent</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>IComparable&lt;T&gt;</code></td><td><code>Comparable&lt;T&gt;</code></td><td>natural ordering of a type</td></tr>
<tr><td><code>IComparer&lt;T&gt;</code></td><td><code>Comparator&lt;T&gt;</code></td><td>a separate, swappable ordering</td></tr>
<tr><td><code>IEnumerable&lt;T&gt;</code></td><td><code>Iterable&lt;T&gt;</code></td><td>works in foreach / for-each loops</td></tr>
<tr><td><code>KeyValuePair&lt;K,V&gt;</code></td><td><code>Map.Entry&lt;K,V&gt;</code></td><td>one entry of a map</td></tr></tbody></table>` },

  { id: "icomparable", title: "IComparable<T>", code: "ComparableDemo",
    summary: "Give a class a natural order so sorts and sorted collections understand it.",
    body: `
<p>Implement <code>IComparable&lt;T&gt;</code> (C#) or <code>Comparable&lt;T&gt;</code> (Java) to give your type a <b>natural order</b>. You write one method:</p>
<ul><li>C#: <code>int CompareTo(T other)</code></li><li>Java: <code>int compareTo(T other)</code></li></ul>
<p>Return a negative number if <code>this</code> comes first, 0 if equal, or positive if <code>this</code> comes after. Then <code>Arrays.sort</code>, <code>List.Sort</code>, <code>TreeSet</code>, <code>SortedSet</code> and generic code with a <code>T : IComparable&lt;T&gt;</code> constraint all just work.</p>
<div class="callout warn">Don't compare numbers with <code>a − b</code>: it can overflow for large ints. Use <code>Integer.compare(a, b)</code> or <code>a.CompareTo(b)</code>.</div>` },

  { id: "icomparer", title: "IComparer<T>", code: "ComparerDemo",
    summary: "Sort the same type in different ways without changing the class.",
    body: `
<p>A class can only have one natural order. An <b>IComparer&lt;T&gt;</b> (C#) or <b>Comparator&lt;T&gt;</b> (Java) is a <b>separate object</b> that compares two items, so you can sort students by name today and by GPA tomorrow.</p>
<p>You can pass one to:</p>
<ul><li>sorts: <code>list.sort(cmp)</code>, <code>list.Sort(cmp)</code></li><li>sorted collections: <code>new TreeMap&lt;&gt;(cmp)</code>, <code>new SortedSet&lt;T&gt;(cmp)</code></li><li>priority queues: <code>new PriorityQueue&lt;&gt;(cmp)</code></li></ul>
<p>Java's <code>Comparator.comparing(...).thenComparing(...).reversed()</code> builds comparators from small pieces. In C# you can use <code>Comparer&lt;T&gt;.Create((a, b) =&gt; ...)</code> or LINQ's <code>OrderBy/ThenBy</code>.</p>` },

  { id: "ienumerable", title: "IEnumerable<T>", code: "IterableDemo",
    summary: "Make your own data structure work in a foreach loop.",
    body: `
<p>Any type that implements <code>IEnumerable&lt;T&gt;</code> (C#) or <code>Iterable&lt;T&gt;</code> (Java) can be looped over with <code>foreach</code> / enhanced <code>for</code>.</p>
<h2>How it works</h2>
<p>The collection hands out an <b>iterator</b> (<code>IEnumerator&lt;T&gt;</code> / <code>Iterator&lt;T&gt;</code>) that remembers where it is. The loop keeps asking "is there a next item?" and "give me the next item".</p>
<h2>The easy way in C#: yield return</h2>
<p>C# can write the iterator for you: put <code>yield return item;</code> inside a loop and the compiler builds the state machine. In Java you write a small class with <code>hasNext()</code> and <code>next()</code>, usually as an anonymous or inner class.</p>
<p>Implementing it also unlocks LINQ (C#) and streams (<code>StreamSupport</code>, Java) on your own structures.</p>` },

  { id: "keyvaluepair", title: "KeyValuePair<TKey, TValue>", code: "KeyValuePairDemo",
    summary: "The little pair type that holds one entry of a map.",
    body: `
<p>When you loop over a dictionary you get both the key and the value together: <code>KeyValuePair&lt;TKey, TValue&gt;</code> in C#, <code>Map.Entry&lt;K, V&gt;</code> in Java.</p>
<ul><li>C#: <code>foreach (var kv in dict) Console.WriteLine(kv.Key + " " + kv.Value);</code>. You can also deconstruct with <code>var (key, value)</code>.</li>
<li>Java: <code>for (var e : map.entrySet()) System.out.println(e.getKey() + " " + e.getValue());</code>. Create one with <code>Map.entry(k, v)</code>.</li></ul>
<p>Our own hash map stores its entries as key-value pairs in each bucket's chain.</p>` },

  { id: "powerful-tools", title: "Powerful Tools", summary: "Measure real performance, and save and load your data.",
    body: `<p>Big-O predicts how code scales. Benchmarking measures it for real. JSON lets your data structures be saved, loaded and sent over the network.</p>` },

  { id: "benchmarking", title: "Benchmarking", code: "Benchmarking", viz: "benchmark",
    summary: "Time real code correctly, and check that Big-O predictions hold.",
    body: `
<p>Big-O tells you how code <i>scales</i>. A <b>benchmark</b> measures how fast it actually runs. The visualizer runs real sorts in your browser and charts the times.</p>
<h2>Doing it right</h2>
<ul><li><b>Use a precise clock:</b> <code>System.nanoTime()</code> (Java) or <code>Stopwatch</code> (C#), not the wall clock.</li>
<li><b>Warm up first.</b> Java and .NET compile hot code while it runs (JIT), so the first runs are slow.</li>
<li><b>Repeat</b> and take the best or median time, since other programs cause noise.</li>
<li><b>Use fresh input each run.</b> Sorting an already-sorted array isn't a fair test.</li>
<li><b>Use the result</b> so the compiler can't skip the work.</li>
<li>For serious work, use a framework: <b>JMH</b> (Java) or <b>BenchmarkDotNet</b> (C#).</li></ul>
<h2>Checking Big-O</h2>
<p>Double <i>n</i> and see what happens to the time. If it doubles, the code is O(n). If it goes up 4×, O(n²). If it's a bit over 2×, O(n log n).</p>` },

  { id: "json", title: "JSON", code: "JsonDemo",
    summary: "Save and load data structures as text, in the format the web speaks.",
    body: `
<p><b>JSON</b> (JavaScript Object Notation) is a simple text format for data, and the standard for web APIs and config files.</p>
<pre class="code" style="border-radius:10px">{ "name": "Ava", "age": 17, "tags": ["robotics", "math"], "active": true }</pre>
<p>It has objects <code>{}</code>, arrays <code>[]</code>, strings, numbers, true/false and null. That's it.</p>
<h2>Serialization</h2>
<p>Turning an object into JSON text is <b>serializing</b>, and turning it back is <b>deserializing</b>.</p>
<ul><li><b>C#</b> has it built in: <code>JsonSerializer.Serialize(obj)</code> and <code>JsonSerializer.Deserialize&lt;T&gt;(text)</code> in <code>System.Text.Json</code>.</li>
<li><b>Java</b> has no built-in JSON library. Most projects add <b>Jackson</b> or <b>Gson</b>. To stay dependency-free, our Java code writes JSON by hand, recursively, which is good practice for walking a tree.</li></ul>
<p>JSON maps naturally onto data structures: objects are hash maps, arrays are lists, and nested JSON is a tree.</p>` },
  ] },
);
