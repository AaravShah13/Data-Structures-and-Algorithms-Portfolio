using System;
using System.Diagnostics;
using System.Linq;

namespace Lessons.CountingSort;

/// <summary>Counting sort: count how many times each value appears, then rebuild. O(n + k).</summary>
public static class CountingSorter
{
    /// <summary>Simple version: just rewrite the array from the counts.</summary>
    public static void SortSimple(int[] a)
    {
        if (a.Length == 0) return;
        int min = a.Min(), max = a.Max();
        var count = new int[max - min + 1];                   // one bucket per possible value
        foreach (int x in a) count[x - min]++;
        int i = 0;
        for (int v = 0; v < count.Length; v++)
            while (count[v]-- > 0) a[i++] = v + min;
    }

    /// <summary>Stable version using prefix sums: count[v] becomes "where the next v goes".</summary>
    public static int[] SortStable(int[] a)
    {
        if (a.Length == 0) return a;
        int min = a.Min(), max = a.Max();
        var count = new int[max - min + 2];
        foreach (int x in a) count[x - min + 1]++;
        for (int v = 1; v < count.Length; v++) count[v] += count[v - 1];   // prefix sums = starting positions
        var output = new int[a.Length];
        foreach (int x in a) output[count[x - min]++] = x;    // left to right keeps equal items in order
        return output;
    }
}

public static class Program
{
    public static void Main()
    {
        int[] grades = { 88, 92, 75, 88, 100, 75, 92, 60, 88 };
        CountingSorter.SortSimple(grades);
        Console.WriteLine($"simple: {string.Join(", ", grades)}");
        Console.WriteLine($"stable: {string.Join(", ", CountingSorter.SortStable(new[] { 4, -2, 7, 0, -2, 3, 7 }))}");

        var r = new Random(1);
        var dice = new int[1_000_000];
        for (int i = 0; i < dice.Length; i++) dice[i] = r.Next(1, 7);
        var sw = Stopwatch.StartNew();
        CountingSorter.SortSimple(dice);
        Console.WriteLine($"1,000,000 dice rolls sorted in {sw.Elapsed.TotalMilliseconds:F1} ms (range k = 6)");
    }
}
