import java.util.*;

/** A hash map with separate chaining: an array of buckets, each a linked list of entries. */
public class ChainedHashMap<K, V> {

    private static class Entry<K, V> {
        final K key;
        V value;
        Entry<K, V> next;
        Entry(K key, V value, Entry<K, V> next) { this.key = key; this.value = value; this.next = next; }
    }

    private Entry<K, V>[] buckets;
    private int size;
    private static final double MAX_LOAD = 0.75;

    @SuppressWarnings("unchecked")
    public ChainedHashMap() { buckets = (Entry<K, V>[]) new Entry[8]; }

    // Turn any key into a bucket index; floorMod keeps negative hash codes valid
    private int indexFor(Object key, int capacity) { return Math.floorMod(Objects.hashCode(key), capacity); }

    public V put(K key, V value) {                       // average O(1)
        int i = indexFor(key, buckets.length);
        for (Entry<K, V> e = buckets[i]; e != null; e = e.next) {
            if (Objects.equals(e.key, key)) { V old = e.value; e.value = value; return old; }   // update
        }
        buckets[i] = new Entry<>(key, value, buckets[i]);  // insert at the front of the chain
        if (++size > MAX_LOAD * buckets.length) resize();
        return null;
    }

    public V get(K key) {
        for (Entry<K, V> e = buckets[indexFor(key, buckets.length)]; e != null; e = e.next)
            if (Objects.equals(e.key, key)) return e.value;
        return null;
    }

    public boolean containsKey(K key) {
        for (Entry<K, V> e = buckets[indexFor(key, buckets.length)]; e != null; e = e.next)
            if (Objects.equals(e.key, key)) return true;
        return false;
    }

    public V remove(K key) {
        int i = indexFor(key, buckets.length);
        Entry<K, V> prev = null;
        for (Entry<K, V> e = buckets[i]; e != null; prev = e, e = e.next) {
            if (Objects.equals(e.key, key)) {
                if (prev == null) buckets[i] = e.next; else prev.next = e.next;
                size--;
                return e.value;
            }
        }
        return null;
    }

    // Double the bucket array and re-hash every entry: O(n), but rare, so O(1) amortized
    @SuppressWarnings("unchecked")
    private void resize() {
        Entry<K, V>[] old = buckets;
        buckets = (Entry<K, V>[]) new Entry[old.length * 2];
        for (Entry<K, V> head : old) {
            for (Entry<K, V> e = head; e != null; ) {
                Entry<K, V> next = e.next;
                int i = indexFor(e.key, buckets.length);
                e.next = buckets[i];
                buckets[i] = e;
                e = next;
            }
        }
    }

    public int size() { return size; }
    public double loadFactor() { return (double) size / buckets.length; }

    public void printBuckets() {
        for (int i = 0; i < buckets.length; i++) {
            StringBuilder sb = new StringBuilder(String.format("  [%2d]", i));
            for (Entry<K, V> e = buckets[i]; e != null; e = e.next) sb.append(" -> ").append(e.key).append('=').append(e.value);
            System.out.println(sb);
        }
    }

    public static void main(String[] args) {
        ChainedHashMap<String, Integer> ages = new ChainedHashMap<>();
        String[] names = {"Ava", "Liam", "Mia", "Noah", "Zoe", "Eli"};
        for (int i = 0; i < names.length; i++) ages.put(names[i], 15 + i);
        System.out.println("size " + ages.size() + ", load factor " + ages.loadFactor());
        ages.printBuckets();
        ages.put("Ava", 99);                              // update, not a new entry
        ages.remove("Noah");
        System.out.println("Ava=" + ages.get("Ava") + ", Noah? " + ages.containsKey("Noah") + ", size " + ages.size());
        ages.put("Kai", 20); ages.put("Ivy", 21);         // 7 > 0.75 * 8, so it resizes to 16
        System.out.println("after resize: " + ages.buckets.length + " buckets, load factor " + ages.loadFactor());

        // In real code, use the library version:
        Map<String, Integer> real = new HashMap<>();
        real.merge("apple", 1, Integer::sum); real.merge("apple", 1, Integer::sum);
        System.out.println("java.util.HashMap word count: " + real);
    }
}
