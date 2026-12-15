import java.util.ArrayList;
import java.util.List;

/** A binary search tree: left subtree smaller, right subtree bigger. No duplicates. */
public class BinarySearchTree<T extends Comparable<T>> {

    private class Node {
        T value;
        Node left, right;
        Node(T value) { this.value = value; }
    }

    private Node root;
    private int size;

    public int size() { return size; }

    public boolean contains(T value) {                  // iterative search: O(h)
        Node n = root;
        while (n != null) {
            int c = value.compareTo(n.value);
            if (c == 0) return true;
            n = c < 0 ? n.left : n.right;
        }
        return false;
    }

    public void insert(T value) { root = insert(root, value); }

    // Recursive insert returns the (possibly new) root of this subtree
    private Node insert(Node n, T value) {
        if (n == null) { size++; return new Node(value); }
        int c = value.compareTo(n.value);
        if (c < 0) n.left = insert(n.left, value);
        else if (c > 0) n.right = insert(n.right, value);
        return n;                                       // c == 0: already present, ignore
    }

    public void delete(T value) { root = delete(root, value); }

    private Node delete(Node n, T value) {
        if (n == null) return null;                     // not found
        int c = value.compareTo(n.value);
        if (c < 0) n.left = delete(n.left, value);
        else if (c > 0) n.right = delete(n.right, value);
        else {
            if (n.left == null) { size--; return n.right; }   // 0 or 1 child: splice out
            if (n.right == null) { size--; return n.left; }
            Node successor = n.right;                         // 2 children: use in-order successor
            while (successor.left != null) successor = successor.left;
            n.value = successor.value;
            n.right = delete(n.right, successor.value);
        }
        return n;
    }

    public T min() { Node n = root; while (n.left != null) n = n.left; return n.value; }
    public T max() { Node n = root; while (n.right != null) n = n.right; return n.value; }

    public int height() { return height(root); }
    private int height(Node n) { return n == null ? -1 : 1 + Math.max(height(n.left), height(n.right)); }

    public List<T> inOrder() { List<T> out = new ArrayList<>(); inOrder(root, out); return out; }
    private void inOrder(Node n, List<T> out) {
        if (n == null) return;
        inOrder(n.left, out); out.add(n.value); inOrder(n.right, out);
    }

    public static void main(String[] args) {
        BinarySearchTree<Integer> bst = new BinarySearchTree<>();
        for (int x : new int[]{50, 30, 70, 20, 40, 60, 80}) bst.insert(x);
        System.out.println("in-order: " + bst.inOrder() + ", height " + bst.height());
        System.out.println("contains 60? " + bst.contains(60) + ", contains 65? " + bst.contains(65));
        System.out.println("min = " + bst.min() + ", max = " + bst.max());
        bst.delete(30);   // two children
        bst.delete(80);   // leaf
        System.out.println("after deleting 30 and 80: " + bst.inOrder());

        BinarySearchTree<Integer> line = new BinarySearchTree<>();
        for (int i = 1; i <= 10; i++) line.insert(i);   // sorted input: worst case
        System.out.println("inserting 1..10 in order gives height " + line.height() + " (a straight line!)");
    }
}
