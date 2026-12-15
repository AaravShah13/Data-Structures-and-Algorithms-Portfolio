/* Lessons, part A: Home → Recursive Sorting */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push(

{ id: "home", title: "Data Structures & Algorithms, Visualized",
  summary: "Every core data structure and algorithm, explained in plain English, with working Java and C# code and an interactive visualizer you can play with.",
  body: `
<h2>How to use this site</h2>
<ul>
  <li><b>Read the idea</b> at the top of each lesson.</li>
  <li><b>Play with the visualizer.</b> Type your own values, press the blue button, then use ⏮ ◀ ▶ to step through it at your own speed. Every step explains what just happened.</li>
  <li><b>Read the code.</b> Switch between <b>Java</b> and <b>C#</b> with the tabs (or the menu at the top right). Every file runs on its own and prints a short demo.</li>
</ul>
<p>Lessons with a <span class="nav-dot" style="margin:0 2px"></span> dot in the sidebar have a visualizer. Work through them in order or jump to whatever you need.</p>` },

{ id: "why-data-structures", title: "Why Data Structures", code: "WhyDataStructures", viz: "searchrace",
  summary: "The same data, organized differently, can make a program thousands of times faster.",
  body: `
<p>A <b>data structure</b> is a way of organizing data in memory so certain operations are fast. An <b>algorithm</b> is a step-by-step recipe that works on that data.</p>
<p>Picking the right structure is often the biggest speed-up you can get. Look at the visualizer: finding a number in a plain list means checking items one by one. If the list is sorted, binary search throws away half the list each step. A hash table jumps straight to the answer.</p>
<table class="cx"><thead><tr><th>Approach</th><th>Steps for 1,000 items</th><th>Steps for 1,000,000 items</th></tr></thead>
<tbody><tr><td>Linear search (unsorted list)</td><td>up to 1,000</td><td>up to 1,000,000</td></tr>
<tr><td>Binary search (sorted array)</td><td>about 10</td><td>about 20</td></tr>
<tr><td>Hash table lookup</td><td>about 1</td><td>about 1</td></tr></tbody></table>
<h2>Every structure is a trade-off</h2>
<p>No structure is best at everything. Arrays are great for jumping to an index but slow to insert into the middle. Linked lists are the opposite. Hash tables find things instantly but keep no order. Balanced trees keep order <i>and</i> stay fast. This course is about learning those trade-offs so you can choose well.</p>
<div class="callout">Ask two questions about any problem: <b>which operations happen most often?</b> and <b>how much data is there?</b> The answers tell you which structure to use.</div>` },

{ id: "introduction", title: "Introduction", summary: "Set up your tools, learn the style rules we follow, and learn how to measure an algorithm's speed.",
  body: `<p>Before building data structures, you need a working setup, a consistent coding style, and a way to talk about speed (Big-O). These three short lessons cover that.</p>`,
  children: [

  { id: "getting-started", title: "Getting Started", code: "HelloDSA",
    summary: "Install Java or .NET, run your first program, and learn the project layout used in every lesson.",
    body: `
<h2>Java setup</h2>
<ol><li>Install a JDK (version 17 or newer), for example from <i>adoptium.net</i>.</li>
<li>Check it works: <code>java -version</code></li>
<li>Save a file as <code>HelloDSA.java</code>, then run it with <code>java HelloDSA.java</code>. Modern Java compiles and runs a single file in one step.</li></ol>
<h2>C# setup</h2>
<ol><li>Install the .NET SDK (version 8 or newer) from <i>dotnet.microsoft.com</i>.</li>
<li>Make a project: <code>dotnet new console -n Lessons</code></li>
<li>Replace <code>Program.cs</code> with a lesson's code and run <code>dotnet run</code>.</li></ol>
<h2>Editors</h2>
<p>Any editor works. VS Code with the Java or C# extension, IntelliJ IDEA (Java), and Visual Studio or Rider (C#) all give you autocomplete and a debugger. Stepping through code in a debugger is one of the best ways to understand these algorithms.</p>
<div class="callout">Every code file on this site is self-contained: copy it, run it, and you'll see a demo printed to the console.</div>` },

  { id: "coding-convention", title: "Coding Convention", code: "CodingConvention",
    summary: "Naming and formatting rules for Java and C#, so code is easy to read.",
    body: `
<p>Code is read far more often than it is written. Following the standard style of each language makes your code instantly familiar to other programmers.</p>
<table class="cx"><thead><tr><th>Thing</th><th>Java</th><th>C#</th></tr></thead><tbody>
<tr><td>Classes, interfaces</td><td><code>LinkedList</code>, <code>Comparable</code></td><td><code>LinkedList</code>, <code>IComparable</code> (I prefix)</td></tr>
<tr><td>Methods</td><td><code>addFirst()</code> camelCase</td><td><code>AddFirst()</code> PascalCase</td></tr>
<tr><td>Properties</td><td>getter <code>getSize()</code></td><td>property <code>Count</code></td></tr>
<tr><td>Local variables, parameters</td><td><code>itemCount</code></td><td><code>itemCount</code></td></tr>
<tr><td>Private fields</td><td><code>size</code></td><td><code>_size</code> or <code>size</code></td></tr>
<tr><td>Constants</td><td><code>MAX_SIZE</code></td><td><code>MaxSize</code></td></tr>
<tr><td>Braces</td><td>same line</td><td>new line (Allman style)</td></tr></tbody></table>
<h2>Rules that matter more than style</h2>
<ul><li><b>Names say what, not how:</b> <code>findMinimum</code>, not <code>loop2</code>.</li>
<li><b>Small methods</b> that do one thing.</li>
<li><b>Guard clauses:</b> check bad input first and return or throw early.</li>
<li><b>Comment the why</b>, not the what. The code already says what it does.</li></ul>` },

  { id: "algorithm-efficiency", title: "Algorithm Efficiency", code: "AlgorithmEfficiency", viz: "growth",
    summary: "Big-O notation: how the work grows as the input grows.",
    body: `
<p>We don't measure algorithms in seconds, because seconds depend on the computer. Instead we count <b>how the number of steps grows</b> as the input size <i>n</i> grows. That's <b>Big-O notation</b>.</p>
<table class="cx"><thead><tr><th>Big-O</th><th>Name</th><th>Example</th></tr></thead><tbody>
<tr><td><span class="o g">O(1)</span></td><td>constant</td><td>read <code>array[5]</code></td></tr>
<tr><td><span class="o g">O(log n)</span></td><td>logarithmic</td><td>binary search</td></tr>
<tr><td><span class="o y">O(n)</span></td><td>linear</td><td>loop over every item once</td></tr>
<tr><td><span class="o y">O(n log n)</span></td><td>linearithmic</td><td>merge sort</td></tr>
<tr><td><span class="o r">O(n²)</span></td><td>quadratic</td><td>a loop inside a loop (bubble sort)</td></tr>
<tr><td><span class="o r">O(2ⁿ)</span></td><td>exponential</td><td>try every subset</td></tr></tbody></table>
<h2>How to find the Big-O</h2>
<ol><li>Count the loops. One loop over <i>n</i> items is O(n). A loop inside a loop is O(n²).</li>
<li>Halving the problem each step gives O(log n).</li>
<li>Drop constants: <code>3n + 7</code> is just O(n).</li>
<li>Keep only the biggest term: <code>n² + n</code> is O(n²).</li></ol>
<p>Use the chart above: change the range of <i>n</i> and watch O(n²) and O(2ⁿ) shoot off the top while O(log n) barely moves.</p>
<div class="callout">Big-O usually describes the <b>worst case</b>. Some lessons also list the best and average case.</div>` },
  ] },

{ id: "simple-sorting", title: "Simple Sorting", summary: "Three easy-to-understand O(n²) sorts, and how to sort text.",
  body: `<p>Sorting puts items in order, and it's the classic way to learn algorithm design. These first three sorts are simple to write and great for small inputs, but slow for big ones: they compare roughly every pair of items.</p>`,
  children: [
  { id: "intro-to-sorting", title: "Intro to Sorting", code: "SortingBasics", viz: "sortstats",
    summary: "What sorting means, how to compare algorithms, and the words you'll see: stable, in-place, adaptive.",
    body: `
<p>A <b>sorting algorithm</b> rearranges items so each one is ≤ the next. Most sorts are built from two basic operations: <b>compare</b> two items and <b>swap</b> two items. Counting those is a good way to compare algorithms, as the visualizer does.</p>
<h2>Words to know</h2>
<ul><li><b>In-place:</b> uses only a few extra variables, not a whole second array.</li>
<li><b>Stable:</b> items that are equal keep their original order. This matters when sorting records, like students by grade.</li>
<li><b>Adaptive:</b> runs faster when the input is already nearly sorted.</li>
<li><b>Comparison sort:</b> only learns about order by comparing pairs. These can never beat O(n log n) in the worst case.</li></ul>
<table class="cx"><thead><tr><th>Sort</th><th>Best</th><th>Worst</th><th>Stable</th><th>In-place</th></tr></thead><tbody>
<tr><td>Bubble</td><td><span class="o y">O(n)</span></td><td><span class="o r">O(n²)</span></td><td>yes</td><td>yes</td></tr>
<tr><td>Selection</td><td><span class="o r">O(n²)</span></td><td><span class="o r">O(n²)</span></td><td>no</td><td>yes</td></tr>
<tr><td>Insertion</td><td><span class="o y">O(n)</span></td><td><span class="o r">O(n²)</span></td><td>yes</td><td>yes</td></tr></tbody></table>` },

  { id: "bubble-sort", title: "Bubble Sort", code: "BubbleSort", viz: "bubble",
    summary: "Repeatedly swap neighbours that are out of order, so the biggest values bubble to the end.",
    body: `
<h2>How it works</h2>
<ol><li>Walk through the array comparing each pair of neighbours.</li>
<li>If the left one is bigger, swap them.</li>
<li>After one full pass, the largest value has bubbled to the end, its final spot.</li>
<li>Repeat on the unsorted part. Each pass fixes one more item.</li>
<li><b>Early exit:</b> if a pass makes no swaps, the array is sorted and we can stop.</li></ol>
<p>Bubble sort is easy to understand but almost never used in practice. It does many more swaps than insertion sort.</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["Best (already sorted)", "O(n)", "O(1)"], ["Average", "O(n²)", "O(1)"], ["Worst (reversed)", "O(n²)", "O(1)"]] }, cxNote: "Stable and in-place." },

  { id: "selection-sort", title: "Selection Sort", code: "SelectionSort", viz: "selection",
    summary: "Find the smallest item and put it first. Then the next smallest, and so on.",
    body: `
<h2>How it works</h2>
<ol><li>Scan the whole unsorted part to find the minimum.</li>
<li>Swap it into the first unsorted position.</li>
<li>That position is now sorted. Repeat for the rest.</li></ol>
<p>Selection sort always does the same number of comparisons, about n²/2, even if the input is already sorted. Its one strength: it does at most <b>n − 1 swaps</b>. That's useful if writing to memory is expensive.</p>
<div class="callout warn">Selection sort is <b>not stable</b>: the long-distance swap can jump an item past an equal one.</div>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["Best", "O(n²)", "O(1)"], ["Average", "O(n²)", "O(1)"], ["Worst", "O(n²)", "O(1)"], ["Swaps", "O(n)", ""]] } },

  { id: "insertion-sort", title: "Insertion Sort", code: "InsertionSort", viz: "insertion",
    summary: "Build a sorted part one item at a time, sliding each new item left into place, like sorting playing cards in your hand.",
    body: `
<h2>How it works</h2>
<ol><li>The first item on its own counts as sorted.</li>
<li>Take the next item (the "key").</li>
<li>Shift bigger items in the sorted part one spot right, until you find where the key belongs.</li>
<li>Drop the key in. The sorted part grew by one. Repeat.</li></ol>
<p>Insertion sort is the best of the simple sorts. On nearly-sorted data it's close to O(n), because each item only moves a little. That's why fast real-world sorts (like Timsort, used by Java and Python) switch to insertion sort for small pieces.</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["Best (already sorted)", "O(n)", "O(1)"], ["Average", "O(n²)", "O(1)"], ["Worst (reversed)", "O(n²)", "O(1)"]] }, cxNote: "Stable, in-place, and adaptive." },

  { id: "sorting-strings", title: "Sorting Strings", code: "SortingStrings", viz: "stringsort",
    summary: "Text is compared character by character. Learn compareTo/CompareTo, case, and culture.",
    body: `
<p>Any sort works on strings: you just swap <code>&lt;</code> for a string comparison. In Java that's <code>a.compareTo(b)</code>, and in C# it's <code>string.Compare(a, b)</code> or <code>a.CompareTo(b)</code>. Both return:</p>
<ul><li>a <b>negative</b> number if <code>a</code> comes first,</li><li><b>0</b> if they're equal,</li><li>a <b>positive</b> number if <code>b</code> comes first.</li></ul>
<h2>Lexicographic order</h2>
<p>Strings compare like words in a dictionary: look at the first character where they differ. If one string runs out first ("car" vs "card"), the shorter one comes first.</p>
<h2>Watch out for case</h2>
<p>Characters compare by their code numbers, and every uppercase letter (A=65) comes before every lowercase letter (a=97). So a plain comparison puts "Zebra" before "apple". Use <code>compareToIgnoreCase</code> (Java) or <code>StringComparer.OrdinalIgnoreCase</code> (C#) when that's not what you want.</p>
<div class="callout"><b>C# note:</b> <code>string.CompareTo</code> uses the current culture's rules, which can differ between computers. Use <code>string.CompareOrdinal</code> or <code>StringComparer.Ordinal</code> when you need the same result everywhere.</div>`,
    cx: { head: ["Operation", "Time"], rows: [["Compare two strings of length m", "O(m)"], ["Sort n strings (comparison sort)", "O(n log n · m)"]] } },
  ] },

{ id: "generics", title: "Generics", code: "Generics",
  summary: "Write one class or method that works with any type: a Stack<Integer>, a Stack<String>, a Stack<Student>.",
  body: `
<p>Without generics, you'd need an <code>IntStack</code>, a <code>StringStack</code>, and so on. With generics you write <code>Stack&lt;T&gt;</code> once. <code>T</code> is a <b>type parameter</b>, a placeholder filled in when you use the class: <code>new Stack&lt;String&gt;()</code>.</p>
<h2>Why not just use Object?</h2>
<p>You could store everything as <code>Object</code>, but then the compiler can't stop you putting a String into a stack of numbers. You'd also need casts everywhere. Generics give <b>type safety</b>: mistakes become compile errors instead of crashes.</p>
<h2>Constraints (bounds)</h2>
<p>Sometimes <code>T</code> must be able to do something, like compare. Sorting needs that:</p>
<ul><li>Java: <code>&lt;T extends Comparable&lt;T&gt;&gt;</code></li><li>C#: <code>where T : IComparable&lt;T&gt;</code></li></ul>
<h2>Java vs C#</h2>
<p>Java <b>erases</b> generic types when compiling, so a <code>List&lt;int&gt;</code> isn't allowed: you must use the wrapper <code>List&lt;Integer&gt;</code>. C# keeps real generic types at runtime, so <code>List&lt;int&gt;</code> works and avoids boxing. You'll see this difference in the code tabs.</p>` },

{ id: "arrays-and-linked-lists", title: "Arrays & Linked Lists", summary: "The two basic ways to store a sequence: side by side in memory, or chained together with references.",
  body: `<p>Almost every other data structure is built from arrays, linked nodes, or both. Understanding their trade-offs is the foundation of the whole course.</p>
<table class="cx"><thead><tr><th>Operation</th><th>Array / ArrayList</th><th>Linked list</th></tr></thead><tbody>
<tr><td>Get item i</td><td><span class="o g">O(1)</span></td><td><span class="o y">O(n)</span></td></tr>
<tr><td>Add/remove at front</td><td><span class="o y">O(n)</span></td><td><span class="o g">O(1)</span></td></tr>
<tr><td>Add at end</td><td><span class="o g">O(1) amortized</span></td><td><span class="o g">O(1) with tail</span></td></tr>
<tr><td>Insert in middle (at a known node)</td><td><span class="o y">O(n)</span></td><td><span class="o g">O(1)</span></td></tr></tbody></table>`,
  children: [
  { id: "review-of-arrays", title: "Review of Arrays", code: "DynamicArray", viz: "dynarray",
    summary: "Fixed-size arrays, and how ArrayList / List<T> grow by doubling.",
    body: `
<p>An <b>array</b> stores items side by side in one block of memory. Because every slot is the same size, the computer finds item <i>i</i> with simple math: <code>start + i × size</code>. That's why indexing is <b>O(1)</b>.</p>
<p>The catch is that an array's size is fixed when you create it. Inserting in the middle means shifting everything after it over by one, which is O(n).</p>
<h2>Dynamic arrays</h2>
<p><code>ArrayList</code> (Java) and <code>List&lt;T&gt;</code> (C#) wrap an array with spare room (<b>capacity</b>). When it's full, they make a new array <b>twice as big</b> and copy everything over.</p>
<p>Copying is O(n), but doubling means it happens rarely: after adding n items, the total copying is less than 2n. Spread over all the adds, each add is <b>O(1) amortized</b> (on average).</p>`,
    cx: { head: ["Operation", "Time"], rows: [["get / set by index", "O(1)"], ["add at end", "O(1) amortized"], ["insert / remove at index", "O(n)"], ["search (unsorted)", "O(n)"]] } },

  { id: "intro-to-linked-lists", title: "Intro to Linked Lists", code: "SinglyLinkedList", viz: "linkedlist",
    summary: "Nodes chained together by references. Cheap to add at the front, slow to index.",
    body: `
<p>A <b>linked list</b> is a chain of <b>nodes</b>. Each node holds a value and a reference (<code>next</code>) to the next node. The list only remembers the first node, the <b>head</b>. The last node's next is <code>null</code>.</p>
<h2>Operations</h2>
<ul><li><b>Add first:</b> point the new node at the old head, then move head. O(1).</li>
<li><b>Get index i:</b> you must walk from the head, i steps. O(n).</li>
<li><b>Add last:</b> O(n) by walking, or O(1) if you also keep a <b>tail</b> reference.</li>
<li><b>Remove:</b> find the node <i>before</i> it and point that node past it.</li></ul>
<h2>Arrays vs linked lists</h2>
<p>Linked lists never need resizing, and adding at the front is instant. But every node costs extra memory for the reference, and the nodes are scattered in memory, which is slower for the CPU cache. In practice dynamic arrays win most of the time. Linked lists shine as building blocks: stacks, queues, LRU caches and hash table chains.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["add / remove first", "O(1)"], ["add last (with tail)", "O(1)"], ["get(i)", "O(n)"], ["find value", "O(n)"], ["remove value", "O(n)"]] } },

  { id: "doubly-and-circular-linked-lists", title: "Doubly & Circular Linked Lists", code: "DoublyLinkedList", viz: "dlist",
    summary: "Add a prev reference to walk both ways, or join the ends into a circle.",
    body: `
<h2>Doubly linked</h2>
<p>Each node has both <code>next</code> and <code>prev</code>. Costs one more reference per node, but now you can:</p>
<ul><li>walk backward from the tail,</li><li>remove the last node in O(1) (you can find the one before it),</li><li>remove any node in O(1) if you already have a reference to it, without searching for its predecessor.</li></ul>
<p>Java's <code>LinkedList</code> and C#'s <code>LinkedList&lt;T&gt;</code> are both doubly linked.</p>
<h2>Circular</h2>
<p>The last node points back to the first instead of <code>null</code>. There's no end, so you loop with a do-while and stop when you get back to the start. This is handy for anything that cycles: taking turns in a game, a round-robin scheduler, or a playlist on repeat.</p>
<p>A <b>sentinel</b> (dummy) node is a common trick: a doubly circular list with one fake node means "empty" is just the sentinel pointing at itself, so insert and remove code never has to check for null.</p>`,
    cx: { head: ["Operation", "Singly", "Doubly"], rows: [["add / remove first", "O(1)", "O(1)"], ["remove last", "O(n)", "O(1)"], ["remove a known node", "O(n)", "O(1)"], ["walk backward", "not possible", "O(n)"]] } },
  ] },

{ id: "stacks-and-queues", title: "Stacks and Queues", summary: "Lists with rules: last-in-first-out and first-in-first-out.",
  body: `<p>Stacks and queues limit where you can add and remove. That sounds like a restriction, but it's exactly what many problems need: undo history, function calls, print jobs, breadth-first search.</p>`,
  children: [
  { id: "stacks", title: "Stacks", code: "ArrayStack", viz: "stack",
    summary: "Last in, first out. Push on top, pop from the top.",
    body: `
<p>A <b>stack</b> is like a pile of plates: you can only add or take from the top. The last thing pushed is the first thing popped (<b>LIFO</b>).</p>
<ul><li><code>push(x)</code>: put x on top.</li><li><code>pop()</code>: remove and return the top.</li><li><code>peek()</code>: look at the top without removing it.</li></ul>
<h2>Where stacks show up</h2>
<ul><li><b>Undo:</b> each action is pushed, and undo pops the latest.</li>
<li><b>The call stack:</b> every method call is pushed, and returning pops it. (That's what a "stack overflow" is.)</li>
<li><b>Matching brackets:</b> push openers, and pop when you see a closer. Try it in the visualizer.</li>
<li><b>Depth-first search</b> and <b>expression evaluation</b> (see the RPN lesson).</li></ul>
<p>An array is the easiest backing store: the top is just the end of the array, so push and pop never shift anything.</p>`,
    cx: { head: ["Operation", "Time"], rows: [["push", "O(1) amortized"], ["pop", "O(1)"], ["peek", "O(1)"]] } },

  { id: "queues", title: "Queues", code: "CircularQueue", viz: "queue",
    summary: "First in, first out. Join at the back, leave from the front.",
    body: `
<p>A <b>queue</b> works like a line at a store: whoever arrives first is served first (<b>FIFO</b>).</p>
<ul><li><code>enqueue(x)</code>: add at the back (rear).</li><li><code>dequeue()</code>: remove from the front.</li></ul>
<h2>The circular array trick</h2>
<p>If you use a plain array and remove from index 0, everything has to shift left: O(n). Instead, keep a <code>front</code> index and a <code>size</code>, and let both ends wrap around with <code>% capacity</code>. Nothing ever shifts, so both operations are O(1). Watch the indexes wrap in the visualizer.</p>
<h2>Where queues show up</h2>
<ul><li>Print jobs, network packets, and tasks waiting for a CPU.</li><li><b>Breadth-first search</b> (explore nearest first).</li><li>Buffers between a fast producer and a slow consumer.</li></ul>`,
    cx: { head: ["Operation", "Time"], rows: [["enqueue", "O(1) amortized"], ["dequeue", "O(1)"], ["peek", "O(1)"]] } },
  ] },

{ id: "trees", title: "Trees", summary: "Hierarchies of nodes: parents and children, with one root at the top.",
  body: `<p>Trees model anything hierarchical, like folders, family trees, and the HTML of a web page. Binary search trees also give fast searching while keeping data sorted.</p>`,
  children: [
  { id: "intro-to-trees", title: "Intro to Trees", code: "TreeTraversals", viz: "traversal",
    summary: "Tree vocabulary, and the four ways to visit every node.",
    body: `
<h2>Vocabulary</h2>
<ul><li><b>Root:</b> the top node. <b>Leaf:</b> a node with no children.</li>
<li><b>Parent / child / sibling:</b> family words for neighbours.</li>
<li><b>Depth</b> of a node: edges from the root. <b>Height</b> of the tree: the depth of the deepest leaf.</li>
<li><b>Binary tree:</b> each node has at most two children, left and right.</li>
<li><b>Subtree:</b> any node plus everything below it. It is a tree too, which is why tree code is usually recursive.</li></ul>
<h2>Traversals</h2>
<table class="cx"><thead><tr><th>Order</th><th>Visit</th><th>Used for</th></tr></thead><tbody>
<tr><td>Pre-order</td><td>node, left, right</td><td>copying a tree, printing folders</td></tr>
<tr><td>In-order</td><td>left, node, right</td><td>sorted output from a BST</td></tr>
<tr><td>Post-order</td><td>left, right, node</td><td>deleting a tree, folder sizes</td></tr>
<tr><td>Level-order</td><td>row by row (with a queue)</td><td>shortest path in edges, printing by level</td></tr></tbody></table>
<p>The first three are depth-first and easiest to write recursively. Level-order is breadth-first and uses a queue.</p>`,
    cx: { head: ["Operation", "Time", "Extra space"], rows: [["Any full traversal", "O(n)", "O(h) recursion, O(w) level-order"]] }, cxNote: "h = height, w = widest level." },

  { id: "binary-search-tree", title: "Binary Search Tree", code: "BinarySearchTree", viz: "bst",
    summary: "Left is smaller, right is bigger. Search by going left or right at each node.",
    body: `
<p>A <b>binary search tree (BST)</b> keeps one rule at every node: everything in the left subtree is smaller, and everything in the right subtree is bigger. To find a value, start at the root and go left or right. Each step skips a whole subtree.</p>
<h2>Operations</h2>
<ul><li><b>Search / insert:</b> walk down comparing. Insert attaches a new leaf where the search fell off.</li>
<li><b>Delete</b> has three cases:
  <ol><li>Leaf: just remove it.</li><li>One child: the child takes its place.</li><li>Two children: copy in its <b>in-order successor</b> (the smallest value in the right subtree), then delete that successor, which has at most one child.</li></ol></li>
<li><b>In-order traversal</b> gives every value in sorted order.</li></ul>
<div class="callout warn">The speed depends on the tree's <b>shape</b>. Inserting already-sorted data (1, 2, 3, 4…) builds a straight line, and every operation becomes O(n). Self-balancing trees (AVL, red-black) fix this.</div>`,
    cx: { head: ["Operation", "Balanced", "Worst (a line)"], rows: [["search", "O(log n)", "O(n)"], ["insert", "O(log n)", "O(n)"], ["delete", "O(log n)", "O(n)"], ["min / max", "O(log n)", "O(n)"], ["in-order traversal", "O(n)", "O(n)"]] } },
  ] },

{ id: "recursive-sorting", title: "Recursive Sorting", summary: "Recursion, divide and conquer, and the two famous O(n log n) sorts.",
  body: `<p>Simple sorts are O(n²). To do better, split the problem into halves, solve each half recursively, and combine the results. Merge sort and quick sort are both built this way.</p>`,
  children: [
  { id: "recursion-intro", title: "Intro to Recursion", code: "RecursionIntro", viz: "recursion",
    summary: "A method that calls itself on a smaller problem, until it reaches a base case.",
    body: `
<p>A <b>recursive</b> method solves a problem by calling itself on a smaller version of the same problem. Every recursive method needs two parts:</p>
<ol><li><b>Base case:</b> a problem so small you answer it directly, like <code>factorial(1) = 1</code>.</li>
<li><b>Recursive case:</b> shrink the problem and call yourself, like <code>factorial(n) = n × factorial(n − 1)</code>.</li></ol>
<p>Each call waits on the <b>call stack</b> until the call it made returns. The visualizer shows the stack growing, then unwinding as answers come back.</p>
<div class="callout warn">Forget the base case (or never get closer to it) and the stack keeps growing until you get a <b>StackOverflowError</b> (Java) or <b>StackOverflowException</b> (C#).</div>
<h2>Recursion can be slow</h2>
<p>Plain recursive Fibonacci calls <code>fib(n−1)</code> and <code>fib(n−2)</code>, which repeat each other's work, so the calls grow like 2ⁿ. Saving answers you've already computed (<b>memoization</b>) makes it O(n). The code shows both versions.</p>`,
    cx: { head: ["Function", "Time", "Stack space"], rows: [["factorial(n)", "O(n)", "O(n)"], ["fib(n) naive", "O(2^n)", "O(n)"], ["fib(n) memoized", "O(n)", "O(n)"]] } },

  { id: "recursive-sorting-concepts", title: "Recursive Sorting Concepts", code: "DivideAndConquer", viz: "recsearch",
    summary: "Divide and conquer: split, solve the pieces, combine.",
    body: `
<p><b>Divide and conquer</b> has three steps:</p>
<ol><li><b>Divide</b> the problem into smaller pieces (usually halves).</li>
<li><b>Conquer</b> each piece recursively. Tiny pieces are base cases.</li>
<li><b>Combine</b> the answers.</li></ol>
<p>Binary search (above) is the simplest example: divide in half, and only one half matters. The code also finds the maximum of an array by divide and conquer.</p>
<h2>Why halving gives log n</h2>
<p>You can only halve <i>n</i> about log₂ n times before reaching 1. So if each level of splitting does O(n) total work (like merging), the whole thing is <b>O(n log n)</b>. That's how merge sort beats the O(n²) sorts.</p>
<p>The two recursive sorts split the work differently:</p>
<ul><li><b>Merge sort:</b> the divide is easy (cut in the middle), and the work is in the combine (merging).</li>
<li><b>Quick sort:</b> the work is in the divide (partitioning around a pivot), and the combine is free.</li></ul>`,
    cx: { head: ["Algorithm", "Time"], rows: [["Recursive binary search", "O(log n)"], ["Divide & conquer max", "O(n)"]] } },

  { id: "merge-sort", title: "Merge Sort", code: "MergeSort", viz: "merge",
    summary: "Split in half, sort each half, merge the two sorted halves. Always O(n log n).",
    body: `
<h2>How it works</h2>
<ol><li>If the array has 0 or 1 items, it's sorted (base case).</li>
<li>Split it into a left half and a right half.</li>
<li>Recursively merge sort each half.</li>
<li><b>Merge:</b> walk both sorted halves with two fingers. Each time, copy the smaller front item into a temporary array. Then copy back.</li></ol>
<p>Merging two sorted lists is fast (O(n)) because you only ever look at the front of each list.</p>
<h2>Pros and cons</h2>
<ul><li>Guaranteed <b>O(n log n)</b>, even in the worst case.</li><li><b>Stable</b>, so it's great for sorting records. Java uses a merge-sort variant (Timsort) for sorting objects.</li>
<li>Needs an <b>extra O(n) array</b> for merging. Not in-place.</li>
<li>Works well on linked lists and on huge files that don't fit in memory (external sorting).</li></ul>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["Best", "O(n log n)", "O(n)"], ["Average", "O(n log n)", "O(n)"], ["Worst", "O(n log n)", "O(n)"]] }, cxNote: "Stable, not in-place." },

  { id: "quick-sort", title: "Quick Sort", code: "QuickSort", viz: "quick",
    summary: "Pick a pivot, put smaller items left and bigger items right, then sort each side.",
    body: `
<h2>How it works</h2>
<ol><li>Pick a <b>pivot</b> (here, the last item).</li>
<li><b>Partition:</b> move everything smaller than the pivot to the left, then put the pivot right after them. The pivot is now in its final position.</li>
<li>Recursively quick sort the left part and the right part.</li></ol>
<h2>Choosing the pivot</h2>
<p>If the pivot always lands near the middle, each split halves the work: O(n log n). If it's always the smallest or biggest (for example, the last item of an already-sorted array), one side is empty and you get <b>O(n²)</b>. Real implementations avoid this by picking a random pivot or the <b>median of three</b> (first, middle, last).</p>
<h2>Why it's popular anyway</h2>
<p>Quick sort is in-place, has very tight inner loops, and uses the CPU cache well, so on average it's usually the fastest comparison sort. Java's <code>Arrays.sort</code> for primitives and C#'s <code>Array.Sort</code> both use quick-sort variants (dual-pivot and introsort).</p>`,
    cx: { head: ["Case", "Time", "Space"], rows: [["Best", "O(n log n)", "O(log n)"], ["Average", "O(n log n)", "O(log n)"], ["Worst (bad pivots)", "O(n²)", "O(n)"]] }, cxNote: "In-place, not stable. Space is the recursion stack." },
  ] },
);
