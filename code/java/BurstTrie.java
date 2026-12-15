import java.util.*;

/** A burst trie: trie nodes at the top, small sorted "containers" of suffixes at the bottom.
 *  When a container grows past a limit it "bursts" into a trie node with new containers below. */
public class BurstTrie {
    private static final int LIMIT = 4;

    private static class TrieNode {
        final Map<Character, Object> children = new TreeMap<>();   // child is a TrieNode or a Container
        boolean endsHere;                                          // a word ends exactly at this node
    }

    private static class Container {
        final TreeSet<String> suffixes = new TreeSet<>();          // sorted, so traversal is in order
    }

    private final TrieNode root = new TrieNode();
    private int bursts;

    public void insert(String word) {
        TrieNode node = root;
        int i = 0;
        while (true) {
            if (i == word.length()) { node.endsHere = true; return; }
            char c = word.charAt(i);
            Object child = node.children.get(c);
            if (child == null) { child = new Container(); node.children.put(c, child); }
            if (child instanceof TrieNode t) { node = t; i++; continue; }

            Container box = (Container) child;
            box.suffixes.add(word.substring(i + 1));               // store only what's after c
            if (box.suffixes.size() > LIMIT) node.children.put(c, burst(box));
            return;
        }
    }

    // Replace a full container with a trie node, sorting its suffixes into new containers
    private TrieNode burst(Container box) {
        bursts++;
        TrieNode t = new TrieNode();
        for (String s : box.suffixes) {
            if (s.isEmpty()) { t.endsHere = true; continue; }
            Container sub = (Container) t.children.computeIfAbsent(s.charAt(0), k -> new Container());
            sub.suffixes.add(s.substring(1));
        }
        return t;
    }

    public boolean contains(String word) {
        TrieNode node = root;
        for (int i = 0; ; i++) {
            if (i == word.length()) return node.endsHere;
            Object child = node.children.get(word.charAt(i));
            if (child == null) return false;
            if (child instanceof Container box) return box.suffixes.contains(word.substring(i + 1));
            node = (TrieNode) child;
        }
    }

    public List<String> sortedWords() {
        List<String> out = new ArrayList<>();
        collect(root, "", out);
        return out;
    }

    private void collect(TrieNode node, String prefix, List<String> out) {
        if (node.endsHere) out.add(prefix);
        node.children.forEach((c, child) -> {
            if (child instanceof TrieNode t) collect(t, prefix + c, out);
            else for (String s : ((Container) child).suffixes) out.add(prefix + c + s);
        });
    }

    public static void main(String[] args) {
        BurstTrie bt = new BurstTrie();
        String[] words = {"cat", "car", "cart", "care", "card", "cab", "dog", "do", "dot", "c", "zebra"};
        for (String w : words) bt.insert(w);
        System.out.println("bursts: " + bt.bursts + " (the 'c' container went past " + LIMIT + " suffixes)");
        System.out.println("sorted: " + bt.sortedWords());
        System.out.println("contains card? " + bt.contains("card") + ", ca? " + bt.contains("ca") + ", c? " + bt.contains("c"));
    }
}
