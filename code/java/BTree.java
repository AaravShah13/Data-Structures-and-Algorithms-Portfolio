import java.util.*;

/** A B-tree of minimum degree t: every node holds t-1 to 2t-1 sorted keys; all leaves are at the same depth. */
public class BTree {
    private final int t;
    private Node root;

    private static class Node {
        final List<Integer> keys = new ArrayList<>();
        final List<Node> children = new ArrayList<>();
        boolean isLeaf() { return children.isEmpty(); }
    }

    public BTree(int minDegree) { this.t = minDegree; this.root = new Node(); }

    private int maxKeys() { return 2 * t - 1; }

    public boolean contains(int key) {
        Node n = root;
        while (true) {
            int i = 0;
            while (i < n.keys.size() && key > n.keys.get(i)) i++;   // find the first key >= target
            if (i < n.keys.size() && n.keys.get(i) == key) return true;
            if (n.isLeaf()) return false;
            n = n.children.get(i);                                  // go down between the keys
        }
    }

    /** Insert top-down: split any full node on the way down, so there's always room. */
    public void insert(int key) {
        if (root.keys.size() == maxKeys()) {           // full root: the tree grows taller (only way it grows)
            Node newRoot = new Node();
            newRoot.children.add(root);
            splitChild(newRoot, 0);
            root = newRoot;
        }
        Node n = root;
        while (!n.isLeaf()) {
            int i = 0;
            while (i < n.keys.size() && key > n.keys.get(i)) i++;
            if (n.children.get(i).keys.size() == maxKeys()) {
                splitChild(n, i);
                if (key > n.keys.get(i)) i++;          // the median moved up; pick the correct side
            }
            n = n.children.get(i);
        }
        int i = 0;
        while (i < n.keys.size() && key > n.keys.get(i)) i++;
        n.keys.add(i, key);
    }

    // Split parent's full child i: the median moves up into the parent, the halves become two nodes
    private void splitChild(Node parent, int i) {
        Node full = parent.children.get(i);
        Node right = new Node();
        int median = full.keys.get(t - 1);

        right.keys.addAll(full.keys.subList(t, full.keys.size()));
        full.keys.subList(t - 1, full.keys.size()).clear();
        if (!full.isLeaf()) {
            right.children.addAll(full.children.subList(t, full.children.size()));
            full.children.subList(t, full.children.size()).clear();
        }
        parent.keys.add(i, median);
        parent.children.add(i + 1, right);
    }

    public int height() { int h = 1; for (Node n = root; !n.isLeaf(); n = n.children.get(0)) h++; return h; }

    public void print() { print(root, 0); }
    private void print(Node n, int depth) {
        System.out.println("  ".repeat(depth) + n.keys);
        for (Node c : n.children) print(c, depth + 1);
    }

    public static void main(String[] args) {
        BTree tree = new BTree(2);                     // t=2: a "2-3-4 tree", 1 to 3 keys per node
        for (int k : new int[]{10, 20, 5, 6, 12, 30, 7, 17, 3, 4, 25, 40}) tree.insert(k);
        tree.print();
        System.out.println("height " + tree.height() + ", contains 17? " + tree.contains(17) + ", contains 18? " + tree.contains(18));

        BTree big = new BTree(50);                     // database-style: up to 99 keys per node
        for (int k = 0; k < 1_000_000; k++) big.insert(k);
        System.out.println("1,000,000 keys with t=50: height " + big.height());
    }
}
