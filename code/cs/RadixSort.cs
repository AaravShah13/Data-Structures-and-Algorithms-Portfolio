using System;
using System.Linq;

namespace Lessons.RadixSort;

/// <summary>LSD radix sort: stable-sort by the ones digit, then tens, then hundreds... O(d * (n + b)).</summary>
public static class RadixSorter
{
    public static void Sort(int[] a)
    {
        if (a.Length == 0) return;
        int max = a.Max();
        for (int place = 1; max / place > 0; place *= 10)
        {
            CountingPass(a, place);
            Console.WriteLine($"  after place {place}: {string.Join(", ", a)}");
        }
    }

    // A stable counting sort on one digit (base 10)
    private static void CountingPass(int[] a, int place)
    {
        var count = new int[10];
        foreach (int x in a) count[x / place % 10]++;
        for (int d = 1; d < 10; d++) count[d] += count[d - 1];   // end positions
        var output = new int[a.Length];
        for (int i = a.Length - 1; i >= 0; i--)                 // right to left keeps it stable
            output[--count[a[i] / place % 10]] = a[i];
        output.CopyTo(a, 0);
    }

    /// <summary>Handles negatives too: sort by bytes with base 256, flipping the sign bit.</summary>
    public static void SortAnyInts(int[] a)
    {
        var output = new int[a.Length];
        for (int shift = 0; shift < 32; shift += 8)
        {
            var count = new int[257];
            foreach (int x in a) count[Digit(x, shift) + 1]++;
            for (int d = 1; d < 257; d++) count[d] += count[d - 1];
            foreach (int x in a) output[count[Digit(x, shift)]++] = x;
            output.CopyTo(a, 0);
        }
    }

    private static int Digit(int x, int shift) => (int)(((uint)x ^ 0x80000000u) >> shift) & 0xFF;
}

public static class Program
{
    public static void Main()
    {
        int[] a = { 170, 45, 75, 90, 802, 24, 2, 66 };
        Console.WriteLine($"start: {string.Join(", ", a)}");
        RadixSorter.Sort(a);
        int[] b = { -5, 300000, 12, -70000, 0, 42, -1 };
        RadixSorter.SortAnyInts(b);
        Console.WriteLine($"base-256 with negatives: {string.Join(", ", b)}");
    }
}
