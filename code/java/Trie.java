import java.util.*;

/** A trie (prefix tree) for fast word lookup and autocomplete. */
public class Trie {

    private static class Node {
        final Map<Character, Node> children = new TreeMap<>();   // TreeMap keeps letters sorted
        boolean isWord;
    }

    private final Node root = new Node();
    private int wordCount;

    public void insert(String word) {                       // O(L)
        Node n = root;
        for (char c : word.toCharArray()) {
            n = n.children.computeIfAbsent(c, k -> new Node());   // create missing nodes
        }
        if (!n.isWord) { n.isWord = true; wordCount++; }
    }

    // Follow the letters; returns null if the path doesn't exist
    private Node find(String prefix) {
        Node n = root;
        for (char c : prefix.toCharArray()) {
            n = n.children.get(c);
            if (n == null) return null;
        }
        return n;
    }

    public boolean contains(String word) {
        Node n = find(word);
        return n != null && n.isWord;                       // the path must end at a word marker
    }

    public boolean startsWith(String prefix) { return find(prefix) != null; }

    // Autocomplete: every word that begins with the prefix, in alphabetical order
    public List<String> wordsWithPrefix(String prefix) {
        List<String> out = new ArrayList<>();
        Node n = find(prefix);
        if (n != null) collect(n, new StringBuilder(prefix), out);
        return out;
    }

    private void collect(Node n, StringBuilder sb, List<String> out) {
        if (n.isWord) out.add(sb.toString());
        for (Map.Entry<Character, Node> e : n.children.entrySet()) {
            sb.append(e.getKey());
            collect(e.getValue(), sb, out);
            sb.deleteCharAt(sb.length() - 1);               // backtrack
        }
    }

    public boolean delete(String word) { return delete(root, word, 0); }

    // Unmark the word, and prune nodes that no longer lead anywhere
    private boolean delete(Node n, String word, int i) {
        if (i == word.length()) {
            if (!n.isWord) return false;
            n.isWord = false;
            wordCount--;
            return true;
        }
        Node child = n.children.get(word.charAt(i));
        if (child == null || !delete(child, word, i + 1)) return false;
        if (!child.isWord && child.children.isEmpty()) n.children.remove(word.charAt(i));
        return true;
    }

    public int size() { return wordCount; }

    public static void main(String[] args) {
        Trie t = new Trie();
        for (String w : new String[]{"car", "cart", "carbon", "cat", "dog", "do", "dot"}) t.insert(w);
        System.out.println("words: " + t.size());
        System.out.println("contains \"car\"?  " + t.contains("car"));
        System.out.println("contains \"ca\"?   " + t.contains("ca") + " (prefix only)");
        System.out.println("startsWith \"ca\"? " + t.startsWith("ca"));
        System.out.println("autocomplete \"car\": " + t.wordsWithPrefix("car"));
        System.out.println("autocomplete \"do\":  " + t.wordsWithPrefix("do"));
        t.delete("cart");
        System.out.println("after deleting \"cart\": " + t.wordsWithPrefix("c"));
    }
}
