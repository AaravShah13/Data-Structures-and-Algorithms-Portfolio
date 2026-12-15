/* Lessons, part B: Self-Balancing Trees → Non-Comparative Sorts */
window.CURRICULUM.push(

{ id: "self-balancing-trees", title: "Self-Balancing Trees", summary: "Structures that stay fast no matter what order data arrives in.",
  body: `<p>A plain BST can turn into a slow straight line. These structures guarantee their shape stays good: either by rotating (AVL), by keeping a heap shape, by staying sorted, or by using randomness (skip list).</p>`,
  children: [
  { id: "binary-heap", title: "Binary Heap", code: "MinHeap", viz: "heap",
    summary: "A complete tree stored in an array where every parent is smaller than its children. Instant access to the minimum.",
    body: `
<p>A <b>min-heap</b> is a binary tree with two rules:</p>
<ol><li><b>Heap order:</b> every parent ≤ its children, so the minimum is always the root.</li>
<li><b>Complete shape:</b> every level is full except the last, which fills left to right.</li></ol>
<p>Because the shape is complete, the tree fits perfectly in an array with no gaps. For the item at index <i>i</i>:</p>
<ul><li>left child = <code>2i + 1</code>, right child = <code>2i + 2</code>, parent = <code>(i − 1) / 2</code></li></ul>
<h2>Operations</h2>
<ul><li><b>Insert:</b> add at the end, then <b>sift up</b>: swap with the parent while smaller.</li>
<li><b>Remove min:</b> take the root, move the last item to the root, then <b>sift down</b>: swap with the smaller child while bigger.</li>
<li><b>Heapify:</b> turn any array into a heap by sifting down from the middle backwards. Surprisingly, this is O(n).</li></ul>
<p>Heaps power <b>priority queues</b> (Java <code>PriorityQueue</code>, C# <code>PriorityQueue&lt;T,P&gt;</code>), Dijkstra's algorithm, and <b>heap sort</b>.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["peek min", "O(1)"], ["insert", "O(log n)"], ["remove min", "O(log n)"], ["build from array (heapify)", "O(n)"], ["search for a value", "O(n)"]] } },

  { id: "avl-tree", title: "AVL Tree", code: "AVLTree", viz: "avl",
    summary: "A BST that rotates itself so the two sides of every node differ in height by at most 1.",
    body: `
<p>An <b>AVL tree</b> is a BST that stores each node's <b>height</b>. The <b>balance factor</b> is height(left) − height(right), and it must stay −1, 0 or +1. After every insert or delete, walk back up the path. If a node's balance hits ±2, fix it with a <b>rotation</b>.</p>
<h2>The four cases</h2>
<table class="cx"><thead><tr><th>Case</th><th>Shape</th><th>Fix</th></tr></thead><tbody>
<tr><td>LL</td><td>left child's left is too tall</td><td>rotate right</td></tr>
<tr><td>RR</td><td>right child's right is too tall</td><td>rotate left</td></tr>
<tr><td>LR</td><td>left child's right is too tall</td><td>rotate left child left, then rotate right</td></tr>
<tr><td>RL</td><td>right child's left is too tall</td><td>rotate right child right, then rotate left</td></tr></tbody></table>
<p>A rotation is just three pointer changes, so it's O(1). It keeps the BST ordering but lifts one side up. Try inserting 40 then 50 in the visualizer: the tree rotates instead of growing a long chain.</p>
<p>The height of an AVL tree is never more than about 1.44 · log₂ n, so every operation is guaranteed <b>O(log n)</b>.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["search", "O(log n)"], ["insert", "O(log n)"], ["delete", "O(log n)"], ["rotation", "O(1)"]] } },

  { id: "sorted-doubly-linked-list", title: "Sorted Doubly Linked List", code: "SortedLinkedList", viz: "sortedlist",
    summary: "A doubly linked list that inserts every item in its sorted position.",
    body: `
<p>Instead of adding at the front or back, a <b>sorted list</b> walks forward until it finds the first item bigger than the new one, and links the new node in before it. The list is always in order.</p>
<h2>What you gain</h2>
<ul><li>The <b>minimum is the head</b> and the <b>maximum is the tail</b>: O(1).</li>
<li>Printing everything in order needs no sorting.</li>
<li>Searches can <b>stop early</b> once they pass where the value would be.</li>
<li>It works as a simple priority queue, and it's the bottom layer of a skip list.</li></ul>
<h2>What it costs</h2>
<p>Insert is O(n), since you must walk to the right spot, and binary search isn't possible because you can't jump to the middle of a linked list. For large data, a balanced tree or skip list is better. Both keep things sorted with O(log n) inserts.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["insert", "O(n)"], ["remove value", "O(n)"], ["find", "O(n)"], ["min / max", "O(1)"], ["remove min / max", "O(1)"]] } },

  { id: "skip-list", title: "Skip List", code: "SkipList", viz: "skiplist",
    summary: "A sorted linked list with randomly built express lanes. Fast like a balanced tree, but simpler.",
    body: `
<p>A <b>skip list</b> is a sorted linked list with extra layers on top. The bottom layer has every item. Each layer above holds roughly half of the items below, which act as "express lanes" for jumping ahead.</p>
<h2>Searching</h2>
<p>Start at the top-left. Move right while the next item is smaller than the target. When you can't, drop down a level. On the bottom level you're right next to the target.</p>
<h2>Inserting: flip coins</h2>
<p>Insert the new item on the bottom level, then flip a coin. Heads: also add it to the next level up, and flip again. So half the items reach level 2, a quarter reach level 3, and so on. No rotations or rebalancing are needed: randomness keeps it balanced <b>on average</b>.</p>
<p>Skip lists are easy to make safe for multiple threads, which is why Java has <code>ConcurrentSkipListMap</code>. Redis also uses them for sorted sets.</p>`,
    cx: { head: ["Operation", "Average", "Worst (very unlucky)"], rows: [["search", "O(log n)", "O(n)"], ["insert", "O(log n)", "O(n)"], ["delete", "O(log n)", "O(n)"], ["space", "O(n)", "O(n log n)"]] } },
  ] },

{ id: "string-related-data-structures", title: "String-Related Data Structures", summary: "Structures designed around the letters inside strings.",
  body: `<p>Hash tables and BSTs treat a string as one opaque value. Tries look inside, letter by letter, so they can answer questions like "which words start with <i>pre</i>?" very quickly.</p>`,
  children: [
  { id: "tries", title: "Tries", code: "Trie", viz: "trie",
    summary: "A tree where each edge is a letter. Words that share a prefix share a path. Perfect for autocomplete.",
    body: `
<p>A <b>trie</b> (from re<i>trie</i>val, often said "try") stores strings as paths from the root. Each node has up to one child per letter, plus a flag that says "a word ends here".</p>
<h2>Operations</h2>
<ul><li><b>Insert:</b> follow the letters, creating missing nodes. Mark the last node as an end.</li>
<li><b>Search:</b> follow the letters. The word exists only if the path exists <i>and</i> the last node is marked.</li>
<li><b>Starts with (prefix):</b> follow the prefix, then collect every word below. That's autocomplete.</li></ul>
<p>The cost depends on the <b>length of the word (L)</b>, not on how many words are stored. Looking up "cat" takes 3 steps whether the trie holds 10 words or 10 million.</p>
<h2>Trade-offs</h2>
<p>Tries can use a lot of memory, since each node needs space for its children. Using a hash map for children (as our code does) keeps it compact. Compressed tries (radix trees) and burst tries reduce memory further.</p>
<p>Used for autocomplete, spell checkers, IP routing tables, and word games.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["insert", "O(L)"], ["search", "O(L)"], ["starts with", "O(L) + results"], ["space", "O(total letters)"]] }, cxNote: "L = length of the word." },
  ] },

{ id: "graphs", title: "Graphs", summary: "Vertices connected by edges: maps, networks, friendships, dependencies.",
  body: `<p>Graphs are the most general structure in this course. Lists and trees are special kinds of graphs. Most of the interesting real-world problems (routes, recommendations, scheduling) are graph problems.</p>`,
  children: [
  { id: "graph-terminology", title: "Intro to Graph Terminology", code: "GraphBasics", viz: "graphterms",
    summary: "Vertices, edges, degree, paths, cycles, and two ways to store a graph.",
    body: `
<h2>Vocabulary</h2>
<ul><li><b>Vertex</b> (node) and <b>edge</b> (a connection between two vertices).</li>
<li><b>Adjacent</b> vertices share an edge. These are <b>neighbours</b>.</li>
<li><b>Degree:</b> how many edges touch a vertex.</li>
<li><b>Directed</b> edges are one-way (A → B); <b>undirected</b> edges go both ways.</li>
<li><b>Weighted</b> edges carry a number, like distance or cost.</li>
<li><b>Path:</b> a sequence of edges. A <b>cycle</b> is a path that returns to its start.</li>
<li><b>Connected:</b> there is a path between every pair of vertices.</li></ul>
<h2>Storing a graph</h2>
<table class="cx"><thead><tr><th></th><th>Adjacency list</th><th>Adjacency matrix</th></tr></thead><tbody>
<tr><td>Idea</td><td>each vertex keeps a list of neighbours</td><td>V×V grid, 1 if connected</td></tr>
<tr><td>Space</td><td><span class="o y">O(V + E)</span></td><td><span class="o r">O(V²)</span></td></tr>
<tr><td>Are A and B connected?</td><td><span class="o y">O(degree)</span></td><td><span class="o g">O(1)</span></td></tr>
<tr><td>List neighbours</td><td><span class="o y">O(degree)</span></td><td><span class="o y">O(V)</span></td></tr>
<tr><td>Best for</td><td>sparse graphs (most real ones)</td><td>dense graphs</td></tr></tbody></table>
<p>Switch between both views in the visualizer.</p>` },

  { id: "unweighted-undirected-graphs", title: "Unweighted/Undirected Graphs", code: "GraphSearch", viz: "bfsdfs",
    summary: "Breadth-first and depth-first search: two ways to visit everything.",
    body: `
<h2>Breadth-first search (BFS)</h2>
<p>Use a <b>queue</b>. Visit the start, then all its neighbours, then their neighbours, in rings spreading outward. Because it explores nearest-first, BFS finds the <b>shortest path</b> (fewest edges) in an unweighted graph.</p>
<h2>Depth-first search (DFS)</h2>
<p>Use a <b>stack</b> (or recursion). Go as deep as possible down one path, then backtrack. DFS is great for:</p>
<ul><li>checking whether two vertices are connected,</li><li>finding cycles,</li><li>solving mazes and puzzles,</li><li>topological sorting (see the next lesson).</li></ul>
<div class="callout">Both must remember which vertices are already <b>visited</b>. Otherwise a cycle makes them loop forever.</div>
<p>Both visit each vertex once and look at each edge once (twice in an undirected graph), so both are <b>O(V + E)</b>.</p>`,
    cx: { head: ["Algorithm", "Time", "Space"], rows: [["BFS", "O(V + E)", "O(V)"], ["DFS", "O(V + E)", "O(V)"], ["Shortest path (unweighted)", "O(V + E)", "O(V)"]] } },

  { id: "weighted-directed-graphs", title: "Weighted/Directed Graphs", code: "WeightedGraph", viz: "dijkstra",
    summary: "One-way edges with costs. Dijkstra's algorithm finds the cheapest route.",
    body: `
<p>In a <b>weighted directed graph</b>, each edge goes one way and has a cost: a one-way street with a travel time, a flight with a price. "Shortest" now means <b>cheapest total weight</b>, not fewest edges, so BFS isn't enough.</p>
<h2>Dijkstra's algorithm</h2>
<ol><li>Set every distance to ∞, except the start, which is 0.</li>
<li>Repeatedly take the unfinished vertex with the <b>smallest distance</b> (a priority queue makes this fast). Its distance is now final.</li>
<li><b>Relax</b> its outgoing edges: if going through it gives a neighbour a shorter distance, update that neighbour.</li></ol>
<p>Remember each vertex's <b>previous</b> vertex, then follow the chain backward from the goal to read off the path.</p>
<div class="callout warn">Dijkstra assumes <b>no negative weights</b>. If edges can be negative, use Bellman-Ford.</div>
<h2>Topological sort</h2>
<p>A directed graph with no cycles (a <b>DAG</b>) can be put in an order where every edge points forward: like getting dressed (socks before shoes). The code includes Kahn's algorithm, which repeatedly removes vertices with no incoming edges.</p>`,
    cx: { head: ["Algorithm", "Time"], rows: [["Dijkstra (binary heap)", "O((V + E) log V)"], ["Topological sort", "O(V + E)"]] } },

  { id: "pathfinding", title: "Pathfinding and Shortest Routes", code: "AStarGrid", viz: "pathfind",
    summary: "BFS vs Dijkstra vs A* on a grid. A* uses a smart guess to explore far less.",
    body: `
<p>Games and map apps find routes on grids and road networks. Here's how the three main algorithms compare:</p>
<table class="cx"><thead><tr><th>Algorithm</th><th>Handles costs?</th><th>Explores</th></tr></thead><tbody>
<tr><td>BFS</td><td>no, every step costs 1</td><td>evenly in all directions</td></tr>
<tr><td>Dijkstra</td><td>yes</td><td>cheapest-first in all directions</td></tr>
<tr><td>A*</td><td>yes</td><td>toward the goal first</td></tr></tbody></table>
<h2>A* (A-star)</h2>
<p>A* is Dijkstra plus a <b>heuristic</b> <i>h(n)</i>: a guess of the remaining distance to the goal. It always expands the cell with the smallest <code>f = g + h</code>, where <i>g</i> is the cost so far.</p>
<p>On a grid with 4-way moves, the <b>Manhattan distance</b> <code>|dx| + |dy|</code> is a good heuristic. As long as the heuristic never <i>overestimates</i> (it's <b>admissible</b>), A* still finds the best path, but explores far fewer cells.</p>
<p>Draw walls and mud in the visualizer, then run all three. BFS walks straight through the mud because it ignores costs.</p>`,
    cx: { head: ["Algorithm", "Time"], rows: [["BFS", "O(V + E)"], ["Dijkstra", "O((V + E) log V)"], ["A* (good heuristic)", "often far less than Dijkstra"]] } },

  { id: "bellman-ford", title: "Bellman-Ford", code: "BellmanFord", viz: "bellmanford",
    summary: "Shortest paths that work with negative edges, and detect negative cycles.",
    body: `
<p>Dijkstra finalizes a vertex as soon as it's the closest one, and assumes nothing can get cheaper later. Negative edges break that. <b>Bellman-Ford</b> takes a simpler, slower approach that always works:</p>
<ol><li>Set all distances to ∞, and the start to 0.</li>
<li><b>Relax every edge.</b> Repeat this whole pass V − 1 times.</li>
<li>Do one more pass. If any distance still improves, there's a <b>negative cycle</b>.</li></ol>
<h2>Why V − 1 passes?</h2>
<p>A shortest path without cycles uses at most V − 1 edges. Each pass is guaranteed to lock in at least one more edge of every shortest path, so after V − 1 passes they're all correct.</p>
<h2>Negative cycles</h2>
<p>If a loop has a negative total, you could go around it forever and keep getting "cheaper", so no shortest path exists. Switch the visualizer to the negative-cycle graph to see it caught. In finance this finds <b>arbitrage</b>: currency trades that loop back with a profit.</p>`,
    cx: { head: ["Algorithm", "Time", "Space"], rows: [["Bellman-Ford", "O(V·E)", "O(V)"]] } },
  ] },

{ id: "non-comparative-sorts", title: "Non-Comparative Sorts", summary: "Sorting without comparing: beat O(n log n) by using the values themselves.",
  body: `<p>Comparison sorts can't do better than O(n log n). But if keys are small whole numbers (or can be split into digits), you can use the value itself as an array index, skip comparisons entirely, and sort in linear time.</p>`,
  children: [
  { id: "counting-sort", title: "Counting Sort", code: "CountingSort", viz: "counting",
    summary: "Count how many of each value, then write them out in order.",
    body: `
<h2>How it works</h2>
<ol><li>Make a <code>count</code> array with one slot for every possible value (0 to max).</li>
<li>For each item, add 1 to <code>count[item]</code>.</li>
<li>Walk the count array from small to big and write each value out <code>count[value]</code> times.</li></ol>
<p>No two items are ever compared. The time is <b>O(n + k)</b>, where <i>k</i> is the range of values. That's excellent when k is small (ages, grades, dice rolls) and terrible when it's huge (sorting 10 numbers between 0 and a billion needs a billion-slot array).</p>
<p>A stable version (needed for sorting records, and for radix sort) uses prefix sums. See <i>Keyed Non-Comparative Sorts</i>.</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["All cases", "O(n + k)", "O(n + k)"]] }, cxNote: "k = range of values (max − min + 1)." },

  { id: "bucket-sort", title: "Bucket Sort", code: "BucketSort", viz: "bucket",
    summary: "Drop values into range buckets, sort each small bucket, and join them.",
    body: `
<h2>How it works</h2>
<ol><li>Make <i>b</i> buckets, each covering an equal slice of the value range.</li>
<li>Drop each item into its bucket. This step is O(n).</li>
<li>Sort each bucket. They're small, so insertion sort is fine.</li>
<li>Join the buckets in order.</li></ol>
<p>If the data is <b>spread evenly</b>, every bucket gets about n/b items and the whole sort is close to <b>O(n)</b>. If everything lands in one bucket, you're back to that bucket's sort: O(n²) with insertion sort.</p>
<p>Bucket sort works on decimals too, as long as you know the range. It's the classic way to sort numbers uniformly spread over [0, 1).</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["Best / average (even spread)", "O(n + b)", "O(n + b)"], ["Worst (all in one bucket)", "O(n²)", "O(n + b)"]] } },

  { id: "radix-sort", title: "Radix Sort", code: "RadixSort", viz: "radix",
    summary: "Sort by the ones digit, then the tens, then the hundreds, using a stable sort each pass.",
    body: `
<h2>How it works (least significant digit first)</h2>
<ol><li>Group the numbers into 10 buckets by their <b>ones</b> digit, then collect them in bucket order.</li>
<li>Do it again using the <b>tens</b> digit.</li>
<li>Repeat for every digit position of the largest number.</li></ol>
<p>This only works because each pass is <b>stable</b>: numbers with the same tens digit stay in the order the ones pass gave them. After the last pass, everything is sorted.</p>
<p>With <i>d</i> digits, it's <b>O(d · (n + 10))</b>. For fixed-size keys like 32-bit integers, d is a constant, so radix sort is linear. It also works on fixed-length strings, letter by letter.</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["All cases", "O(d·(n + b))", "O(n + b)"]] }, cxNote: "d = number of digits, b = base (10 here)." },
  ] },
);
