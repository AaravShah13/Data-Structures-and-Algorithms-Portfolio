/** Small functions with known complexities. Each counts its own "steps" so you can watch them grow. */
public class ComplexityExamples {
    static long steps;

    static int constant(int[] a) { steps++; return a[0]; }                            // O(1)

    static int logarithmic(int n) {                                                    // O(log n): i doubles
        int count = 0;
        for (int i = 1; i < n; i *= 2) { steps++; count++; }
        return count;
    }

    static long linear(int[] a) { long s = 0; for (int x : a) { steps++; s += x; } return s; }   // O(n)

    static int quadratic(int[] a) {                                                    // O(n^2): all pairs
        int pairs = 0;
        for (int i = 0; i < a.length; i++)
            for (int j = i + 1; j < a.length; j++) { steps++; if (a[i] == a[j]) pairs++; }
        return pairs;
    }

    static void linearithmic(int[] a, int lo, int hi) {                                // O(n log n): halve + linear work
        if (hi - lo <= 1) return;
        int mid = (lo + hi) / 2;
        linearithmic(a, lo, mid);
        linearithmic(a, mid, hi);
        steps += hi - lo;                                                              // the "merge" step
    }

    static long exponential(int n) { steps++; return n < 2 ? n : exponential(n - 1) + exponential(n - 2); }   // O(2^n)

    // Amortized: a dynamic array that doubles. Total copies stay under 2n, so O(1) per add on average.
    static long amortizedCopies(int n) {
        long copies = 0; int capacity = 1, size = 0;
        for (int i = 0; i < n; i++) {
            if (size == capacity) { copies += size; capacity *= 2; }
            size++;
        }
        return copies;
    }

    public static void main(String[] args) {
        System.out.printf("%8s %8s %8s %10s %12s%n", "n", "log n", "n", "n log n", "n^2");
        for (int n = 16; n <= 4096; n *= 4) {
            int[] a = new int[n];
            long[] s = new long[4];
            steps = 0; logarithmic(n); s[0] = steps;
            steps = 0; linear(a); s[1] = steps;
            steps = 0; linearithmic(a, 0, n); s[2] = steps;
            steps = 0; quadratic(a); s[3] = steps;
            System.out.printf("%8d %8d %8d %10d %12d%n", n, s[0], s[1], s[2], s[3]);
        }
        for (int n = 10; n <= 25; n += 5) { steps = 0; exponential(n); System.out.printf("fib(%d): %,d calls (2^n growth)%n", n, steps); }
        for (int n = 1000; n <= 1_000_000; n *= 10)
            System.out.printf("%,d adds to a doubling array: %,d copies (%.2f per add)%n", n, amortizedCopies(n), amortizedCopies(n) / (double) n);
    }
}
