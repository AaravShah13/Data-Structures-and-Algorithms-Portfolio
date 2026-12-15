import java.util.Arrays;

/** Merge sort: split in half, sort each half recursively, merge the sorted halves. */
public class MergeSort {

    public static void sort(int[] arr) {
        int[] temp = new int[arr.length];          // one shared buffer, allocated once
        sort(arr, temp, 0, arr.length - 1);
    }

    private static void sort(int[] arr, int[] temp, int lo, int hi) {
        if (lo >= hi) return;                      // 0 or 1 items: already sorted
        int mid = lo + (hi - lo) / 2;
        sort(arr, temp, lo, mid);                  // sort left half
        sort(arr, temp, mid + 1, hi);              // sort right half
        merge(arr, temp, lo, mid, hi);             // combine
    }

    // Merge two sorted runs arr[lo..mid] and arr[mid+1..hi]
    private static void merge(int[] arr, int[] temp, int lo, int mid, int hi) {
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) {
            // <= keeps equal items in their original order: that makes it stable
            temp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
        }
        while (i <= mid) temp[k++] = arr[i++];     // copy leftovers
        while (j <= hi) temp[k++] = arr[j++];
        System.arraycopy(temp, lo, arr, lo, hi - lo + 1);
    }

    // Bottom-up version: no recursion. Merge runs of size 1, then 2, 4, 8...
    public static void sortBottomUp(int[] arr) {
        int n = arr.length;
        int[] temp = new int[n];
        for (int width = 1; width < n; width *= 2)
            for (int lo = 0; lo < n - width; lo += 2 * width)
                merge(arr, temp, lo, lo + width - 1, Math.min(lo + 2 * width - 1, n - 1));
    }

    public static void main(String[] args) {
        int[] a = {38, 27, 43, 3, 9, 82, 10};
        sort(a);
        System.out.println("top-down:  " + Arrays.toString(a));

        int[] b = {5, 1, 4, 2, 8, 0, 2, 9, 7};
        sortBottomUp(b);
        System.out.println("bottom-up: " + Arrays.toString(b));

        int[] big = new java.util.Random(1).ints(1_000_000, 0, 1_000_000).toArray();
        long t = System.nanoTime();
        sort(big);
        System.out.printf("sorted 1,000,000 numbers in %d ms%n", (System.nanoTime() - t) / 1_000_000);
    }
}
