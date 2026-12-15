/** Counting steps to see Big-O in action: O(1), O(log n), O(n), O(n log n), O(n^2). */
public class AlgorithmEfficiency {

    static long constant(int n)    { return 1; }                     // O(1)

    static long logarithmic(int n) {                                 // O(log n): halve each time
        long steps = 0;
        for (int i = n; i > 1; i /= 2) steps++;
        return steps;
    }

    static long linear(int n) {                                      // O(n): one loop
        long steps = 0;
        for (int i = 0; i < n; i++) steps++;
        return steps;
    }

    static long linearithmic(int n) {                                // O(n log n): loop × halving loop
        long steps = 0;
        for (int i = 0; i < n; i++)
            for (int j = n; j > 1; j /= 2) steps++;
        return steps;
    }

    static long quadratic(int n) {                                   // O(n^2): loop inside a loop
        long steps = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) steps++;
        return steps;
    }

    public static void main(String[] args) {
        System.out.printf("%8s %6s %8s %8s %12s %14s%n", "n", "O(1)", "O(logn)", "O(n)", "O(n log n)", "O(n^2)");
        for (int n : new int[]{10, 100, 1_000, 10_000}) {
            System.out.printf("%8d %6d %8d %8d %12d %14d%n",
                n, constant(n), logarithmic(n), linear(n), linearithmic(n), quadratic(n));
        }
        System.out.println("Each 10x bigger n: O(n) grows 10x, O(n^2) grows 100x, O(log n) barely moves.");
    }
}
