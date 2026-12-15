import java.util.Arrays;

/** LSD radix sort: stable-sort by the ones digit, then tens, then hundreds... O(d * (n + b)). */
public class RadixSort {

    static void sort(int[] a) {
        if (a.length == 0) return;
        int max = Arrays.stream(a).max().getAsInt();
        for (int place = 1; max / place > 0; place *= 10) {
            countingPass(a, place);
            System.out.println("  after place " + place + ": " + Arrays.toString(a));
        }
    }

    // A stable counting sort on one digit (base 10)
    private static void countingPass(int[] a, int place) {
        int[] count = new int[10];
        for (int x : a) count[(x / place) % 10]++;
        for (int d = 1; d < 10; d++) count[d] += count[d - 1];   // end positions
        int[] out = new int[a.length];
        for (int i = a.length - 1; i >= 0; i--) {                // right to left keeps it stable
            int d = (a[i] / place) % 10;
            out[--count[d]] = a[i];
        }
        System.arraycopy(out, 0, a, 0, a.length);
    }

    /** Handles negatives too: sort by bytes with base 256, flipping the sign bit. */
    static void sortAnyInts(int[] a) {
        int[] out = new int[a.length];
        for (int shift = 0; shift < 32; shift += 8) {
            int[] count = new int[257];
            for (int x : a) count[digit(x, shift) + 1]++;
            for (int d = 1; d < 257; d++) count[d] += count[d - 1];
            for (int x : a) out[count[digit(x, shift)]++] = x;
            System.arraycopy(out, 0, a, 0, a.length);
        }
    }

    private static int digit(int x, int shift) { return ((x ^ Integer.MIN_VALUE) >>> shift) & 0xFF; }

    public static void main(String[] args) {
        int[] a = {170, 45, 75, 90, 802, 24, 2, 66};
        System.out.println("start: " + Arrays.toString(a));
        sort(a);
        int[] b = {-5, 300000, 12, -70000, 0, 42, -1};
        sortAnyInts(b);
        System.out.println("base-256 with negatives: " + Arrays.toString(b));
    }
}
