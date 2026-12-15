import java.util.*;
import java.util.function.ToIntFunction;

/** Counting sort and radix sort on objects, using an integer key pulled from each object. */
public class KeyedCountingSort {

    record Order(String id, int priority, int zip) {}

    /** Stable counting sort of objects by a small integer key in [0, maxKey]. O(n + k). */
    static <T> List<T> countingSort(List<T> items, ToIntFunction<T> key, int maxKey) {
        int[] count = new int[maxKey + 2];
        for (T item : items) count[key.applyAsInt(item) + 1]++;
        for (int k = 1; k < count.length; k++) count[k] += count[k - 1];     // starting positions
        @SuppressWarnings("unchecked") T[] out = (T[]) new Object[items.size()];
        for (T item : items) out[count[key.applyAsInt(item)]++] = item;      // stable: left to right
        return Arrays.asList(out);
    }

    /** LSD radix sort of objects by a non-negative int key, one decimal digit per pass. */
    static <T> List<T> radixSort(List<T> items, ToIntFunction<T> key) {
        int max = items.stream().mapToInt(key).max().orElse(0);
        List<T> cur = items;
        for (int place = 1; max / place > 0; place *= 10) {
            final int p = place;
            cur = countingSort(cur, item -> key.applyAsInt(item) / p % 10, 9);  // digit is the key
        }
        return cur;
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
            new Order("A1", 2, 94110), new Order("B2", 0, 10001), new Order("C3", 1, 60601),
            new Order("D4", 2, 10001), new Order("E5", 0, 94110), new Order("F6", 1, 30301));

        System.out.println("by priority (0 = urgent), stable:");
        for (Order o : countingSort(orders, Order::priority, 2)) System.out.println("  " + o);

        System.out.println("by zip code (radix sort):");
        for (Order o : radixSort(orders, Order::zip)) System.out.println("  " + o);
    }
}
