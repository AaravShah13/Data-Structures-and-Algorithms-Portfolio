import java.util.*;

/** Bucket sort: spread values into buckets by range, sort each small bucket, then concatenate. */
public class BucketSort {

    /** Sorts doubles in [0, 1). Average O(n + k) when values are spread evenly. */
    static void sort(double[] a, int bucketCount) {
        List<List<Double>> buckets = new ArrayList<>();
        for (int i = 0; i < bucketCount; i++) buckets.add(new ArrayList<>());

        for (double x : a) buckets.get((int) (x * bucketCount)).add(x);   // which slice of [0,1)?

        int i = 0;
        for (List<Double> b : buckets) {
            insertionSort(b);                                 // buckets are small, so this is cheap
            for (double x : b) a[i++] = x;
        }
    }

    static void insertionSort(List<Double> list) {
        for (int i = 1; i < list.size(); i++) {
            double key = list.get(i);
            int j = i - 1;
            while (j >= 0 && list.get(j) > key) { list.set(j + 1, list.get(j)); j--; }
            list.set(j + 1, key);
        }
    }

    /** Integers in any range: map each value to a bucket using min and max. */
    static void sortInts(int[] a, int bucketCount) {
        if (a.length == 0) return;
        int min = Arrays.stream(a).min().getAsInt(), max = Arrays.stream(a).max().getAsInt();
        double width = (max - min + 1) / (double) bucketCount;
        List<List<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < bucketCount; i++) buckets.add(new ArrayList<>());
        for (int x : a) buckets.get((int) ((x - min) / width)).add(x);
        int i = 0;
        for (List<Integer> b : buckets) {
            Collections.sort(b);
            for (int x : b) a[i++] = x;
        }
    }

    public static void main(String[] args) {
        double[] d = {0.42, 0.32, 0.23, 0.52, 0.25, 0.47, 0.51, 0.08, 0.91};
        sort(d, 5);
        System.out.println("doubles: " + Arrays.toString(d));
        int[] scores = {47, 12, 85, 33, 91, 5, 60, 72, 28, 99, 51};
        sortInts(scores, 4);
        System.out.println("ints:    " + Arrays.toString(scores));
    }
}
