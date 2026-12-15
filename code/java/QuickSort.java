import java.util.Arrays;
import java.util.concurrent.ThreadLocalRandom;

/** Quick sort: partition around a pivot, then sort each side. */
public class QuickSort {

    public static void sort(int[] arr) { sort(arr, 0, arr.length - 1); }

    private static void sort(int[] arr, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(arr, lo, hi);            // pivot lands at its final index p
        sort(arr, lo, p - 1);
        sort(arr, p + 1, hi);
    }

    // Lomuto partition with a random pivot (avoids the O(n^2) sorted-input trap)
    private static int partition(int[] arr, int lo, int hi) {
        int r = ThreadLocalRandom.current().nextInt(lo, hi + 1);
        swap(arr, r, hi);                          // move the random pivot to the end
        int pivot = arr[hi];
        int i = lo;                                // arr[lo..i-1] are all < pivot
        for (int j = lo; j < hi; j++) {
            if (arr[j] < pivot) swap(arr, i++, j);
        }
        swap(arr, i, hi);                          // pivot goes right after the smaller items
        return i;
    }

    private static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    // Quickselect: find the k-th smallest in O(n) on average, using the same partition
    public static int quickselect(int[] arr, int k) {
        int lo = 0, hi = arr.length - 1;
        while (true) {
            int p = partition(arr, lo, hi);
            if (p == k) return arr[p];
            if (k < p) hi = p - 1; else lo = p + 1;
        }
    }

    public static void main(String[] args) {
        int[] a = {10, 80, 30, 90, 40, 50, 70};
        sort(a);
        System.out.println("sorted: " + Arrays.toString(a));

        int[] sortedInput = new int[100_000];
        for (int i = 0; i < sortedInput.length; i++) sortedInput[i] = i;
        sort(sortedInput);                          // fine thanks to the random pivot
        System.out.println("already-sorted input of 100,000 handled fine");

        int[] b = {7, 2, 9, 4, 1, 8};
        System.out.println("median (3rd smallest, index 2) = " + quickselect(b, 2));
    }
}
