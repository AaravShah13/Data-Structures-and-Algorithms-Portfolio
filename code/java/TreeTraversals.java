import java.util.*;

/** The four ways to visit every node of a binary tree, plus height and size. */
public class TreeTraversals {

    static class Node {
        int value;
        Node left, right;
        Node(int value, Node left, Node right) { this.value = value; this.left = left; this.right = right; }
        Node(int value) { this(value, null, null); }
    }

    static void preOrder(Node n, List<Integer> out) {    // node, left, right
        if (n == null) return;
        out.add(n.value);
        preOrder(n.left, out);
        preOrder(n.right, out);
    }

    static void inOrder(Node n, List<Integer> out) {     // left, node, right
        if (n == null) return;
        inOrder(n.left, out);
        out.add(n.value);
        inOrder(n.right, out);
    }

    static void postOrder(Node n, List<Integer> out) {   // left, right, node
        if (n == null) return;
        postOrder(n.left, out);
        postOrder(n.right, out);
        out.add(n.value);
    }

    static List<Integer> levelOrder(Node root) {          // breadth-first, uses a queue
        List<Integer> out = new ArrayList<>();
        if (root == null) return out;
        Queue<Node> queue = new ArrayDeque<>();
        queue.add(root);
        while (!queue.isEmpty()) {
            Node n = queue.remove();
            out.add(n.value);
            if (n.left != null) queue.add(n.left);
            if (n.right != null) queue.add(n.right);
        }
        return out;
    }

    // Pre-order without recursion, using an explicit stack
    static List<Integer> preOrderIterative(Node root) {
        List<Integer> out = new ArrayList<>();
        Deque<Node> stack = new ArrayDeque<>();
        if (root != null) stack.push(root);
        while (!stack.isEmpty()) {
            Node n = stack.pop();
            out.add(n.value);
            if (n.right != null) stack.push(n.right);    // push right first so left pops first
            if (n.left != null) stack.push(n.left);
        }
        return out;
    }

    static int height(Node n) { return n == null ? -1 : 1 + Math.max(height(n.left), height(n.right)); }
    static int size(Node n)   { return n == null ? 0 : 1 + size(n.left) + size(n.right); }

    public static void main(String[] args) {
        //          40
        //        /    \
        //      20      60
        //     /  \    /  \
        //   10   30  50   70
        //        /
        //      25
        Node root = new Node(40,
            new Node(20, new Node(10), new Node(30, new Node(25), null)),
            new Node(60, new Node(50), new Node(70)));

        List<Integer> a = new ArrayList<>(), b = new ArrayList<>(), c = new ArrayList<>();
        preOrder(root, a); inOrder(root, b); postOrder(root, c);
        System.out.println("pre-order:   " + a);
        System.out.println("in-order:    " + b + "  <- sorted, because this is a BST");
        System.out.println("post-order:  " + c);
        System.out.println("level-order: " + levelOrder(root));
        System.out.println("pre-order (stack, no recursion): " + preOrderIterative(root));
        System.out.println("height = " + height(root) + ", size = " + size(root));
    }
}
