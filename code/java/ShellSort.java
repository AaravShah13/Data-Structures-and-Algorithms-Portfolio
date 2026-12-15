import java.util.Arrays;

/** Shellsort: insertion sort over shrinking gaps, so items move long distances early. */
public class ShellSort {

    /** Uses Knuth's gap sequence 1, 4, 13, 40, ... (h = 3h + 1). Roughly O(n^1.5). */
    static long sort(int[] a) {
        long comparisons = 0;
        int gap = 1;
        while (gap < a.length / 3) gap = 3 * gap + 1;

        for (; gap >= 1; gap /= 3) {
            // A "gapped" insertion sort: every gap-th item forms its own sorted sublist
            for (int i = gap; i < a.length; i++) {
                int key = a[i];
                int j = i;
                while (j >= gap && a[j - gap] > key) {
                    comparisons++;
                    a[j] = a[j - gap];
                    j -= gap;
                }
                if (j >= gap) comparisons++;
                a[j] = key;
            }
        }
        return comparisons;
    }

    static long insertionSort(int[] a) {
        long comparisons = 0;
        for (int i = 1; i < a.length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { comparisons++; a[j + 1] = a[j]; j--; }
            if (j >= 0) comparisons++;
            a[j + 1] = key;
        }
        return comparisons;
    }

    public static void main(String[] args) {
        int[] small = {35, 33, 42, 10, 14, 19, 27, 44, 26, 31};
        sort(small);
        System.out.println("sorted: " + Arrays.toString(small));

        java.util.Random r = new java.util.Random(7);
        int[] data = new int[20_000];
        for (int i = 0; i < data.length; i++) data[i] = r.nextInt(1_000_000);
        long shell = sort(data.clone()), ins = insertionSort(data.clone());
        System.out.printf("20,000 random ints: shellsort %,d comparisons vs insertion sort %,d%n", shell, ins);
    }
}
