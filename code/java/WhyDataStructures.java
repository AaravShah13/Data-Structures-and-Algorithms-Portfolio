import java.util.*;

/** Why data structures matter: three ways to find a number, and how many steps each takes. */
public class WhyDataStructures {

    // Check items one by one. Works on any list, sorted or not.
    static int linearSearch(int[] items, int target, int[] steps) {
        for (int i = 0; i < items.length; i++) {
            steps[0]++;
            if (items[i] == target) return i;
        }
        return -1;
    }

    // Only works on sorted data: look at the middle, throw away half.
    static int binarySearch(int[] sorted, int target, int[] steps) {
        int lo = 0, hi = sorted.length - 1;
        while (lo <= hi) {
            steps[0]++;
            int mid = lo + (hi - lo) / 2;           // avoids overflow of (lo + hi)
            if (sorted[mid] == target) return mid;
            if (sorted[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int n = 1_000_000;
        int[] data = new int[n];
        for (int i = 0; i < n; i++) data[i] = i * 2;      // sorted even numbers
        int target = data[n - 10];

        int[] s1 = {0}, s2 = {0};
        linearSearch(data, target, s1);
        binarySearch(data, target, s2);

        Set<Integer> set = new HashSet<>();               // a hash table
        for (int x : data) set.add(x);
        boolean found = set.contains(target);             // about 1 step

        System.out.println("Searching 1,000,000 items for " + target);
        System.out.println("Linear search steps: " + s1[0]);
        System.out.println("Binary search steps: " + s2[0]);
        System.out.println("HashSet lookup:      ~1 step (found = " + found + ")");
    }
}
