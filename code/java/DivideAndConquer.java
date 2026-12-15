/** Divide and conquer: split the problem, solve the halves recursively, combine. */
public class DivideAndConquer {

    // Recursive binary search: only one half can contain the target.
    static int binarySearch(int[] a, int target, int lo, int hi) {
        if (lo > hi) return -1;                                  // base case: empty range
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;                        // base case: found
        if (target < a[mid]) return binarySearch(a, target, lo, mid - 1);
        return binarySearch(a, target, mid + 1, hi);
    }

    // Maximum by divide and conquer: max of the left half vs max of the right half.
    static int max(int[] a, int lo, int hi) {
        if (lo == hi) return a[lo];                              // one item: it's the max
        int mid = (lo + hi) / 2;
        int leftMax = max(a, lo, mid);                           // conquer each half
        int rightMax = max(a, mid + 1, hi);
        return Math.max(leftMax, rightMax);                      // combine
    }

    // Count how many times a value appears, by splitting in half.
    static int count(int[] a, int value, int lo, int hi) {
        if (lo > hi) return 0;
        if (lo == hi) return a[lo] == value ? 1 : 0;
        int mid = (lo + hi) / 2;
        return count(a, value, lo, mid) + count(a, value, mid + 1, hi);
    }

    public static void main(String[] args) {
        int[] sorted = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
        System.out.println("binarySearch(23) -> index " + binarySearch(sorted, 23, 0, sorted.length - 1));
        System.out.println("binarySearch(7)  -> index " + binarySearch(sorted, 7, 0, sorted.length - 1));

        int[] data = {14, 3, 77, 21, 9, 77, 40};
        System.out.println("max = " + max(data, 0, data.length - 1));
        System.out.println("count of 77 = " + count(data, 77, 0, data.length - 1));
    }
}
