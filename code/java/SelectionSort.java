import java.util.Arrays;

/** Selection sort: repeatedly select the smallest remaining item and swap it into place. */
public class SelectionSort {

    public static <T extends Comparable<T>> void sort(T[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            int min = i;                                   // index of smallest seen so far
            for (int j = i + 1; j < n; j++) {
                if (arr[j].compareTo(arr[min]) < 0) min = j;
            }
            if (min != i) {                                // at most n-1 swaps in total
                T tmp = arr[i];
                arr[i] = arr[min];
                arr[min] = tmp;
            }
        }
    }

    public static void main(String[] args) {
        Integer[] nums = {29, 10, 14, 37, 13};
        System.out.println("Before: " + Arrays.toString(nums));
        sort(nums);
        System.out.println("After:  " + Arrays.toString(nums));
    }
}
