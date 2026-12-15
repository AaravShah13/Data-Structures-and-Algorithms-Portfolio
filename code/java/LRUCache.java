import java.util.*;

/** An LRU cache: a hash map for O(1) lookup plus a doubly linked list ordered by recent use. */
public class LRUCache<K, V> {

    private class Node {
        K key; V value;
        Node prev, next;
        Node(K key, V value) { this.key = key; this.value = value; }
    }

    private final int capacity;
    private final Map<K, Node> map = new HashMap<>();
    private final Node head = new Node(null, null);   // sentinel: most recent is head.next
    private final Node tail = new Node(null, null);   // sentinel: least recent is tail.prev

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public V get(K key) {                             // O(1)
        Node n = map.get(key);
        if (n == null) return null;                   // cache miss
        moveToFront(n);                               // it was just used
        return n.value;
    }

    public void put(K key, V value) {                 // O(1)
        Node n = map.get(key);
        if (n != null) { n.value = value; moveToFront(n); return; }
        if (map.size() == capacity) {                 // full: evict the least recently used
            Node lru = tail.prev;
            unlink(lru);
            map.remove(lru.key);
            System.out.println("    evict " + lru.key);
        }
        n = new Node(key, value);
        map.put(key, n);
        addFront(n);
    }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
    private void moveToFront(Node n) { unlink(n); addFront(n); }

    @Override public String toString() {
        List<String> parts = new ArrayList<>();
        for (Node n = head.next; n != tail; n = n.next) parts.add(n.key + "=" + n.value);
        return "[MRU] " + String.join(", ", parts) + " [LRU]";
    }

    public static void main(String[] args) {
        LRUCache<String, Integer> cache = new LRUCache<>(3);
        cache.put("a", 1); cache.put("b", 2); cache.put("c", 3);
        System.out.println(cache);
        System.out.println("get a -> " + cache.get("a") + "   " + cache);
        System.out.println("put d:");
        cache.put("d", 4);                            // b is least recent, so it goes
        System.out.println(cache);
        System.out.println("get b -> " + cache.get("b") + " (miss)");

        // Java's LinkedHashMap can do this in a few lines with access order + removeEldestEntry
        Map<String, Integer> builtIn = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 3; }
        };
        builtIn.put("a", 1); builtIn.put("b", 2); builtIn.put("c", 3); builtIn.get("a"); builtIn.put("d", 4);
        System.out.println("LinkedHashMap version (LRU first): " + builtIn);
    }
}
