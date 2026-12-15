import java.util.ArrayList;
import java.util.List;

/** An AVL tree: a BST that rotates to keep every node's balance factor in {-1, 0, +1}. */
public class AVLTree<T extends Comparable<T>> {

    private class Node {
        T value;
        Node left, right;
        int height = 1;
        Node(T value) { this.value = value; }
    }

    private Node root;

    private int height(Node n) { return n == null ? 0 : n.height; }
    private int balance(Node n) { return n == null ? 0 : height(n.left) - height(n.right); }
    private void update(Node n) { n.height = 1 + Math.max(height(n.left), height(n.right)); }

    //     y            x
    //    / \          / \
    //   x   C  -->   A   y
    //  / \              / \
    // A   B            B   C
    private Node rotateRight(Node y) {
        Node x = y.left;
        y.left = x.right;
        x.right = y;
        update(y);
        update(x);
        return x;
    }

    private Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        update(x);
        update(y);
        return y;
    }

    // Fix a node whose balance is off by 2, choosing among the four cases
    private Node rebalance(Node n) {
        update(n);
        int b = balance(n);
        if (b > 1) {                                        // left-heavy
            if (balance(n.left) < 0) n.left = rotateLeft(n.left);    // LR case: rotate child first
            return rotateRight(n);                                   // LL case
        }
        if (b < -1) {                                       // right-heavy
            if (balance(n.right) > 0) n.right = rotateRight(n.right); // RL case
            return rotateLeft(n);                                     // RR case
        }
        return n;
    }

    public void insert(T value) { root = insert(root, value); }

    private Node insert(Node n, T value) {
        if (n == null) return new Node(value);
        int c = value.compareTo(n.value);
        if (c < 0) n.left = insert(n.left, value);
        else if (c > 0) n.right = insert(n.right, value);
        else return n;                                      // no duplicates
        return rebalance(n);                                // fix balance on the way back up
    }

    public void delete(T value) { root = delete(root, value); }

    private Node delete(Node n, T value) {
        if (n == null) return null;
        int c = value.compareTo(n.value);
        if (c < 0) n.left = delete(n.left, value);
        else if (c > 0) n.right = delete(n.right, value);
        else {
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node s = n.right;
            while (s.left != null) s = s.left;              // in-order successor
            n.value = s.value;
            n.right = delete(n.right, s.value);
        }
        return rebalance(n);
    }

    public boolean contains(T value) {
        Node n = root;
        while (n != null) {
            int c = value.compareTo(n.value);
            if (c == 0) return true;
            n = c < 0 ? n.left : n.right;
        }
        return false;
    }

    public int height() { return height(root); }

    public List<T> inOrder() { List<T> out = new ArrayList<>(); walk(root, out); return out; }
    private void walk(Node n, List<T> out) { if (n != null) { walk(n.left, out); out.add(n.value); walk(n.right, out); } }

    // Print the tree sideways: right subtree on top
    public void print() { print(root, ""); }
    private void print(Node n, String indent) {
        if (n == null) return;
        print(n.right, indent + "    ");
        System.out.println(indent + n.value + " (bf " + balance(n) + ")");
        print(n.left, indent + "    ");
    }

    public static void main(String[] args) {
        AVLTree<Integer> avl = new AVLTree<>();
        for (int i = 1; i <= 15; i++) avl.insert(i);       // sorted input: a plain BST would have height 15
        System.out.println("inserted 1..15, height = " + avl.height() + " (plain BST would be 15)");
        avl.print();
        avl.delete(8); avl.delete(1); avl.delete(2);
        System.out.println("after deletes: " + avl.inOrder() + ", height = " + avl.height());
        System.out.println("contains 9? " + avl.contains(9));
    }
}
