import java.util.*;

/** Huffman coding: frequent characters get short bit codes, rare ones get long codes. */
public class HuffmanCoding {

    // A leaf holds a character; an internal node just joins two subtrees
    record Node(char ch, int freq, Node left, Node right) {
        boolean isLeaf() { return left == null; }
    }

    static Node buildTree(String text) {
        Map<Character, Integer> freq = new TreeMap<>();
        for (char c : text.toCharArray()) freq.merge(c, 1, Integer::sum);

        // Min-heap by frequency (ties broken by character so the output is repeatable)
        PriorityQueue<Node> pq = new PriorityQueue<>(Comparator.comparingInt(Node::freq).thenComparing(n -> minChar(n)));
        freq.forEach((c, f) -> pq.add(new Node(c, f, null, null)));
        if (pq.size() == 1) pq.add(new Node('\0', 0, null, null));   // edge case: one distinct char

        // Repeatedly join the two rarest subtrees
        while (pq.size() > 1) {
            Node a = pq.poll(), b = pq.poll();
            pq.add(new Node('\0', a.freq() + b.freq(), a, b));
        }
        return pq.poll();
    }

    private static char minChar(Node n) { return n.isLeaf() ? n.ch() : (char) Math.min(minChar(n.left()), minChar(n.right())); }

    // Left edge = 0, right edge = 1; a leaf's path is its code
    static void buildCodes(Node n, String path, Map<Character, String> codes) {
        if (n.isLeaf()) { codes.put(n.ch(), path); return; }
        buildCodes(n.left(), path + "0", codes);
        buildCodes(n.right(), path + "1", codes);
    }

    static String encode(String text, Map<Character, String> codes) {
        StringBuilder sb = new StringBuilder();
        for (char c : text.toCharArray()) sb.append(codes.get(c));
        return sb.toString();
    }

    // Walk the tree bit by bit; every leaf reached is one character. No code is a prefix of another.
    static String decode(String bits, Node root) {
        StringBuilder sb = new StringBuilder();
        Node n = root;
        for (char b : bits.toCharArray()) {
            n = b == '0' ? n.left() : n.right();
            if (n.isLeaf()) { sb.append(n.ch()); n = root; }
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        String text = "abracadabra alakazam";
        Node root = buildTree(text);
        Map<Character, String> codes = new TreeMap<>();
        buildCodes(root, "", codes);
        codes.forEach((c, code) -> System.out.println("  '" + c + "' -> " + code));

        String bits = encode(text, codes);
        System.out.println("encoded: " + bits);
        System.out.println("decoded: " + decode(bits, root));
        System.out.printf("%d bits vs %d bits as 8-bit chars (%.0f%% smaller)%n",
            bits.length(), text.length() * 8, 100.0 * (1 - bits.length() / (text.length() * 8.0)));
    }
}
