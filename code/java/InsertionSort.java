import java.util.Arrays;

/** Insertion sort: grow a sorted part by sliding each new item left into place. */
public class InsertionSort {

    public static <T extends Comparable<T>> void sort(T[] arr) {
        for (int i = 1; i < arr.length; i++) {
            T key = arr[i];                 // the item to insert
            int j = i - 1;
            // Shift bigger items one step right to open a gap for key
            while (j >= 0 && arr[j].compareTo(key) > 0) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;               // drop key into the gap
        }
    }

    public static void main(String[] args) {
        Integer[] nums = {12, 11, 13, 5, 6};
        System.out.println("Before: " + Arrays.toString(nums));
        sort(nums);
        System.out.println("After:  " + Arrays.toString(nums));

        Integer[] nearly = {1, 2, 4, 3, 5, 6};   // nearly sorted: only one shift needed
        sort(nearly);
        System.out.println("Nearly sorted input: " + Arrays.toString(nearly));
    }
}
