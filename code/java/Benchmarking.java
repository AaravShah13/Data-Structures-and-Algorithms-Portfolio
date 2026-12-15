import java.util.*;

/** A careful micro-benchmark: warm up, repeat, use fresh input, keep the result, report the median. */
public class Benchmarking {

    interface Sorter { void sort(int[] a); }

    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
        }
    }

    static long sink;                                     // results go here so the JIT can't skip the work

    static double medianMillis(Sorter sorter, int n, int runs, Random rnd) {
        double[] times = new double[runs];
        for (int r = 0; r < runs; r++) {
            int[] data = rnd.ints(n, 0, 1_000_000).toArray();    // fresh input every run
            long start = System.nanoTime();
            sorter.sort(data);
            times[r] = (System.nanoTime() - start) / 1e6;
            sink += data[n / 2];
        }
        Arrays.sort(times);
        return times[runs / 2];
    }

    public static void main(String[] args) {
        Random rnd = new Random(1);
        Sorter insertion = Benchmarking::insertionSort, library = Arrays::sort;

        for (int i = 0; i < 20; i++) { medianMillis(insertion, 2000, 1, rnd); medianMillis(library, 2000, 1, rnd); }   // warm-up

        System.out.printf("%8s %14s %14s%n", "n", "insertion ms", "Arrays.sort ms");
        double prevIns = 0, prevLib = 0;
        for (int n = 2000; n <= 16000; n *= 2) {
            double ins = medianMillis(insertion, n, 5, rnd), lib = medianMillis(library, n, 5, rnd);
            String ratio = prevIns == 0 ? "" : String.format("   x%.1f / x%.1f when n doubles", ins / prevIns, lib / prevLib);
            System.out.printf("%8d %14.2f %14.2f%s%n", n, ins, lib, ratio);
            prevIns = ins; prevLib = lib;
        }
        System.out.println("(insertion ~x4 = O(n^2); Arrays.sort ~x2 = O(n log n). Exact times vary by machine.)");
        if (sink == 42) System.out.println();
    }
}
