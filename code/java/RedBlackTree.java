import java.util.*;

/** A red-black tree (insert + search). Rules: root is black, no red node has a red child,
 *  and every path from a node down to a null has the same number of black nodes. */
public class RedBlackTree<T extends Comparable<T>> {
    private static final boolean RED = true, BLACK = false;

    private class Node {
        T value;
        Node left, right, parent;
        boolean color = RED;                          // new nodes start red
        Node(T value, Node parent) { this.value = value; this.parent = parent; }
    }

    private Node root;
    private int rotations;

    private boolean isRed(Node n) { return n != null && n.color == RED; }

    public boolean contains(T value) {
        Node n = root;
        while (n != null) {
            int c = value.compareTo(n.value);
            if (c == 0) return true;
            n = c < 0 ? n.left : n.right;
        }
        return false;
    }

    public void insert(T value) {
        Node parent = null, cur = root;
        while (cur != null) {                         // ordinary BST insert first
            parent = cur;
            int c = value.compareTo(cur.value);
            if (c == 0) return;
            cur = c < 0 ? cur.left : cur.right;
        }
        Node n = new Node(value, parent);
        if (parent == null) root = n;
        else if (value.compareTo(parent.value) < 0) parent.left = n;
        else parent.right = n;
        fixAfterInsert(n);
    }

    private void fixAfterInsert(Node n) {
        while (isRed(n.parent)) {                     // red parent + red child breaks the rules
            Node p = n.parent, g = p.parent;
            boolean parentIsLeft = p == g.left;
            Node uncle = parentIsLeft ? g.right : g.left;

            if (isRed(uncle)) {                       // case 1: red uncle -> recolor, move the problem up
                p.color = BLACK; uncle.color = BLACK; g.color = RED;
                n = g;
            } else {
                if (parentIsLeft && n == p.right) { rotateLeft(p); n = p; p = n.parent; }        // case 2: zig-zag
                else if (!parentIsLeft && n == p.left) { rotateRight(p); n = p; p = n.parent; }
                p.color = BLACK; g.color = RED;      // case 3: straight line -> rotate grandparent
                if (parentIsLeft) rotateRight(g); else rotateLeft(g);
            }
        }
        root.color = BLACK;
    }

    private void rotateLeft(Node x) {
        rotations++;
        Node y = x.right;
        x.right = y.left;
        if (y.left != null) y.left.parent = x;
        replaceInParent(x, y);
        y.left = x;
        x.parent = y;
    }

    private void rotateRight(Node x) {
        rotations++;
        Node y = x.left;
        x.left = y.right;
        if (y.right != null) y.right.parent = x;
        replaceInParent(x, y);
        y.right = x;
        x.parent = y;
    }

    private void replaceInParent(Node old, Node replacement) {
        replacement.parent = old.parent;
        if (old.parent == null) root = replacement;
        else if (old == old.parent.left) old.parent.left = replacement;
        else old.parent.right = replacement;
    }

    /** Check every rule; returns the black height, or throws if a rule is broken. */
    public int verify() { if (isRed(root)) throw new IllegalStateException("red root"); return verify(root); }
    private int verify(Node n) {
        if (n == null) return 1;
        if (isRed(n) && (isRed(n.left) || isRed(n.right))) throw new IllegalStateException("red-red at " + n.value);
        int l = verify(n.left), r = verify(n.right);
        if (l != r) throw new IllegalStateException("black heights differ at " + n.value);
        return l + (isRed(n) ? 0 : 1);
    }

    public int height() { return height(root); }
    private int height(Node n) { return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right)); }

    public void print() { print(root, ""); }
    private void print(Node n, String indent) {
        if (n == null) return;
        print(n.right, indent + "     ");
        System.out.println(indent + n.value + (isRed(n) ? "(R)" : "(B)"));
        print(n.left, indent + "     ");
    }

    public static void main(String[] args) {
        RedBlackTree<Integer> t = new RedBlackTree<>();
        for (int x : new int[]{10, 20, 30, 15, 25, 5, 1, 8}) t.insert(x);
        t.print();
        System.out.println("black height " + t.verify() + ", rotations " + t.rotations);

        RedBlackTree<Integer> big = new RedBlackTree<>();
        for (int i = 0; i < 100_000; i++) big.insert(i);   // sorted input, the worst case for a plain BST
        System.out.println("100,000 sorted inserts: height " + big.height() + " (limit 2*log2(n+1) = 34), valid: black height " + big.verify());
        System.out.println("contains 77777? " + big.contains(77_777));
    }
}
