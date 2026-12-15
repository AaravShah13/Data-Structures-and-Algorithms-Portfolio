import java.util.Arrays;

/** Counting sort: count how many times each value appears, then rebuild. O(n + k) where k is the value range. */
public class CountingSort {

    /** Simple version: just rewrite the array from the counts. */
    static void sortSimple(int[] a) {
        if (a.length == 0) return;
        int min = Arrays.stream(a).min().getAsInt(), max = Arrays.stream(a).max().getAsInt();
        int[] count = new int[max - min + 1];                 // one bucket per possible value
        for (int x : a) count[x - min]++;
        int i = 0;
        for (int v = 0; v < count.length; v++)
            while (count[v]-- > 0) a[i++] = v + min;
    }

    /** Stable version using prefix sums: count[v] becomes "where the next v goes". */
    static int[] sortStable(int[] a) {
        if (a.length == 0) return a;
        int min = Arrays.stream(a).min().getAsInt(), max = Arrays.stream(a).max().getAsInt();
        int[] count = new int[max - min + 2];
        for (int x : a) count[x - min + 1]++;
        for (int v = 1; v < count.length; v++) count[v] += count[v - 1];   // prefix sums = starting positions
        int[] out = new int[a.length];
        for (int x : a) out[count[x - min]++] = x;            // left to right keeps equal items in order
        return out;
    }

    public static void main(String[] args) {
        int[] grades = {88, 92, 75, 88, 100, 75, 92, 60, 88};
        int[] copy = grades.clone();
        sortSimple(copy);
        System.out.println("simple: " + Arrays.toString(copy));
        System.out.println("stable: " + Arrays.toString(sortStable(new int[]{4, -2, 7, 0, -2, 3, 7})));

        int[] dice = new int[1_000_000];
        java.util.Random r = new java.util.Random(1);
        for (int i = 0; i < dice.length; i++) dice[i] = 1 + r.nextInt(6);
        long t = System.nanoTime();
        sortSimple(dice);
        System.out.printf("1,000,000 dice rolls sorted in %.1f ms (range k = 6)%n", (System.nanoTime() - t) / 1e6);
    }
}
