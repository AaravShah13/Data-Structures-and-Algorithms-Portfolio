import java.util.Arrays;

/** Bubble sort: swap neighbours that are out of order until a pass makes no swaps. */
public class BubbleSort {

    public static <T extends Comparable<T>> void sort(T[] arr) {
        int n = arr.length;
        for (int pass = 0; pass < n - 1; pass++) {
            boolean swapped = false;
            // After each pass the largest remaining item is at the end, so stop earlier each time.
            for (int j = 0; j < n - 1 - pass; j++) {
                if (arr[j].compareTo(arr[j + 1]) > 0) {
                    T tmp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = tmp;
                    swapped = true;
                }
            }
            if (!swapped) return;   // no swaps means already sorted: best case O(n)
        }
    }

    public static void main(String[] args) {
        Integer[] nums = {64, 34, 25, 12, 22, 11, 90};
        System.out.println("Before: " + Arrays.toString(nums));
        sort(nums);
        System.out.println("After:  " + Arrays.toString(nums));

        String[] names = {"Zoe", "Ava", "Maya", "Leo"};
        sort(names);
        System.out.println("Names:  " + Arrays.toString(names));
    }
}
