import java.util.*;

/** A sorted set backed by an AVL tree, with floor, ceiling, range queries and rank. */
public class OrderedSet<T extends Comparable<T>> implements Iterable<T> {

    private class Node {
        T value;
        Node left, right;
        int height = 1, size = 1;                   // size = nodes in this subtree (for rank)
        Node(T value) { this.value = value; }
    }

    private Node root;

    private int h(Node n) { return n == null ? 0 : n.height; }
    private int sz(Node n) { return n == null ? 0 : n.size; }
    private void update(Node n) { n.height = 1 + Math.max(h(n.left), h(n.right)); n.size = 1 + sz(n.left) + sz(n.right); }

    private Node rotateRight(Node y) { Node x = y.left; y.left = x.right; x.right = y; update(y); update(x); return x; }
    private Node rotateLeft(Node x) { Node y = x.right; x.right = y.left; y.left = x; update(x); update(y); return y; }

    private Node balance(Node n) {
        update(n);
        int b = h(n.left) - h(n.right);
        if (b > 1) { if (h(n.left.left) < h(n.left.right)) n.left = rotateLeft(n.left); return rotateRight(n); }
        if (b < -1) { if (h(n.right.right) < h(n.right.left)) n.right = rotateRight(n.right); return rotateLeft(n); }
        return n;
    }

    public boolean add(T v) { int before = size(); root = add(root, v); return size() > before; }
    private Node add(Node n, T v) {
        if (n == null) return new Node(v);
        int c = v.compareTo(n.value);
        if (c < 0) n.left = add(n.left, v); else if (c > 0) n.right = add(n.right, v); else return n;
        return balance(n);
    }

    public boolean remove(T v) { int before = size(); root = remove(root, v); return size() < before; }
    private Node remove(Node n, T v) {
        if (n == null) return null;
        int c = v.compareTo(n.value);
        if (c < 0) n.left = remove(n.left, v);
        else if (c > 0) n.right = remove(n.right, v);
        else {
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node s = n.right;
            while (s.left != null) s = s.left;
            n.value = s.value;
            n.right = remove(n.right, s.value);
        }
        return balance(n);
    }

    public int size() { return sz(root); }

    public boolean contains(T v) {
        for (Node n = root; n != null; ) {
            int c = v.compareTo(n.value);
            if (c == 0) return true;
            n = c < 0 ? n.left : n.right;
        }
        return false;
    }

    /** Largest value <= v, or null. */
    public T floor(T v) {
        T best = null;
        for (Node n = root; n != null; ) {
            int c = v.compareTo(n.value);
            if (c == 0) return n.value;
            if (c > 0) { best = n.value; n = n.right; } else n = n.left;   // candidate; try for a bigger one
        }
        return best;
    }

    /** Smallest value >= v, or null. */
    public T ceiling(T v) {
        T best = null;
        for (Node n = root; n != null; ) {
            int c = v.compareTo(n.value);
            if (c == 0) return n.value;
            if (c < 0) { best = n.value; n = n.left; } else n = n.right;
        }
        return best;
    }

    /** How many values are strictly less than v. O(log n) thanks to subtree sizes. */
    public int rank(T v) {
        int r = 0;
        for (Node n = root; n != null; ) {
            int c = v.compareTo(n.value);
            if (c <= 0) n = n.left;
            else { r += sz(n.left) + 1; n = n.right; }
        }
        return r;
    }

    /** All values in [lo, hi], skipping subtrees that can't contain any. */
    public List<T> range(T lo, T hi) { List<T> out = new ArrayList<>(); range(root, lo, hi, out); return out; }
    private void range(Node n, T lo, T hi, List<T> out) {
        if (n == null) return;
        if (lo.compareTo(n.value) < 0) range(n.left, lo, hi, out);
        if (lo.compareTo(n.value) <= 0 && hi.compareTo(n.value) >= 0) out.add(n.value);
        if (hi.compareTo(n.value) > 0) range(n.right, lo, hi, out);
    }

    @Override public Iterator<T> iterator() {                // in-order with an explicit stack
        Deque<Node> stack = new ArrayDeque<>();
        for (Node n = root; n != null; n = n.left) stack.push(n);
        return new Iterator<>() {
            public boolean hasNext() { return !stack.isEmpty(); }
            public T next() {
                Node n = stack.pop();
                for (Node m = n.right; m != null; m = m.left) stack.push(m);
                return n.value;
            }
        };
    }

    @Override public String toString() { StringJoiner j = new StringJoiner(", ", "{", "}"); for (T v : this) j.add(v.toString()); return j.toString(); }

    public static void main(String[] args) {
        OrderedSet<Integer> set = new OrderedSet<>();
        for (int x : new int[]{50, 20, 80, 10, 30, 70, 90, 30, 60}) set.add(x);   // the second 30 is ignored
        System.out.println(set + "  size " + set.size());
        System.out.println("floor(55) = " + set.floor(55) + ", ceiling(55) = " + set.ceiling(55) + ", ceiling(95) = " + set.ceiling(95));
        System.out.println("range [25, 70] = " + set.range(25, 70));
        System.out.println("rank(60) = " + set.rank(60) + " values are smaller");
        set.remove(50);
        System.out.println("after remove(50): " + set);

        TreeSet<Integer> builtIn = new TreeSet<>(List.of(50, 20, 80, 10, 30));   // Java's red-black-tree set
        System.out.println("TreeSet floor(25) = " + builtIn.floor(25) + ", subSet(15, 60) = " + builtIn.subSet(15, 60));
    }
}
