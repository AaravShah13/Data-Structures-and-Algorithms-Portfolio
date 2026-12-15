import java.util.Arrays;

/** The building blocks every sort uses: compare, swap, and checking the result. */
public class SortingBasics {

    static int comparisons = 0, swaps = 0;

    // Generic compare: works for any Comparable type (Integer, String, your own classes...)
    static <T extends Comparable<T>> boolean less(T a, T b) {
        comparisons++;
        return a.compareTo(b) < 0;
    }

    static <T> void swap(T[] arr, int i, int j) {
        swaps++;
        T tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
    }

    static <T extends Comparable<T>> boolean isSorted(T[] arr) {
        for (int i = 1; i < arr.length; i++)
            if (arr[i].compareTo(arr[i - 1]) < 0) return false;
        return true;
    }

    // Number of out-of-order pairs. A sorted array has 0, a reversed one has n(n-1)/2.
    // Simple sorts that swap neighbours must do exactly this many swaps.
    static <T extends Comparable<T>> int inversions(T[] arr) {
        int count = 0;
        for (int i = 0; i < arr.length; i++)
            for (int j = i + 1; j < arr.length; j++)
                if (arr[j].compareTo(arr[i]) < 0) count++;
        return count;
    }

    public static void main(String[] args) {
        Integer[] nums = {5, 2, 9, 1, 7};
        System.out.println(Arrays.toString(nums) + " sorted? " + isSorted(nums) + ", inversions = " + inversions(nums));

        // A tiny sort built only from less() and swap(): insertion sort
        for (int i = 1; i < nums.length; i++)
            for (int j = i; j > 0 && less(nums[j], nums[j - 1]); j--)
                swap(nums, j, j - 1);

        System.out.println(Arrays.toString(nums) + " sorted? " + isSorted(nums));
        System.out.println("comparisons = " + comparisons + ", swaps = " + swaps);

        // The built-in sorts:
        String[] words = {"pear", "apple", "fig"};
        Arrays.sort(words);
        System.out.println(Arrays.toString(words));
    }
}
