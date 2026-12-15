import java.util.*;

/** Map.Entry<K, V> holds one key and its value: what you get when you loop over a map. */
public class KeyValuePairDemo {
    public static void main(String[] args) {
        Map<String, Integer> stock = new TreeMap<>(Map.of("apples", 12, "pears", 0, "kiwis", 30, "plums", 7));

        for (Map.Entry<String, Integer> e : stock.entrySet())
            System.out.println("  " + e.getKey() + " -> " + e.getValue());

        // Change values while iterating via the entry itself
        for (Map.Entry<String, Integer> e : stock.entrySet()) e.setValue(e.getValue() + 1);
        System.out.println("restocked: " + stock);

        // Create standalone pairs
        Map.Entry<String, Integer> pair = Map.entry("mangos", 5);
        System.out.println("standalone entry: " + pair.getKey() + "=" + pair.getValue());

        // Sort entries by value (maps themselves sort by key)
        List<Map.Entry<String, Integer>> byCount = new ArrayList<>(stock.entrySet());
        byCount.sort(Map.Entry.<String, Integer>comparingByValue().reversed());
        System.out.println("by count, high to low: " + byCount);

        // A list of pairs allows duplicate keys, unlike a map
        List<Map.Entry<String, Integer>> scores = List.of(Map.entry("Ava", 90), Map.entry("Ben", 85), Map.entry("Ava", 95));
        Map<String, Integer> best = new TreeMap<>();
        for (var e : scores) best.merge(e.getKey(), e.getValue(), Math::max);
        System.out.println("best score each: " + best);
    }
}
