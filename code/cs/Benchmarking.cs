using System;
using System.Diagnostics;
using System.Linq;

namespace Lessons.Benchmarking;

/// <summary>A careful micro-benchmark: warm up, repeat, use fresh input, keep the result, report the median.</summary>
public static class Program
{
    static void InsertionSort(int[] a)
    {
        for (int i = 1; i < a.Length; i++)
        {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
        }
    }

    static long _sink;                                    // results go here so the JIT can't skip the work

    static double MedianMillis(Action<int[]> sorter, int n, int runs, Random rnd)
    {
        var times = new double[runs];
        for (int r = 0; r < runs; r++)
        {
            var data = Enumerable.Range(0, n).Select(_ => rnd.Next(1_000_000)).ToArray();   // fresh input every run
            var sw = Stopwatch.StartNew();
            sorter(data);
            times[r] = sw.Elapsed.TotalMilliseconds;
            _sink += data[n / 2];
        }
        Array.Sort(times);
        return times[runs / 2];
    }

    public static void Main()
    {
        var rnd = new Random(1);
        Action<int[]> insertion = InsertionSort, library = Array.Sort;

        for (int i = 0; i < 20; i++) { MedianMillis(insertion, 2000, 1, rnd); MedianMillis(library, 2000, 1, rnd); }   // warm-up

        Console.WriteLine($"{"n",8} {"insertion ms",14} {"Array.Sort ms",14}");
        double prevIns = 0, prevLib = 0;
        for (int n = 2000; n <= 16000; n *= 2)
        {
            double ins = MedianMillis(insertion, n, 5, rnd), lib = MedianMillis(library, n, 5, rnd);
            string ratio = prevIns == 0 ? "" : $"   x{ins / prevIns:F1} / x{lib / prevLib:F1} when n doubles";
            Console.WriteLine($"{n,8} {ins,14:F2} {lib,14:F2}{ratio}");
            prevIns = ins; prevLib = lib;
        }
        Console.WriteLine("(insertion ~x4 = O(n^2); Array.Sort ~x2 = O(n log n). Exact times vary by machine.)");
        if (_sink == 42) Console.WriteLine();
    }
}
