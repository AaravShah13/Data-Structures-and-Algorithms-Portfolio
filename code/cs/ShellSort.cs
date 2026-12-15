using System;

namespace Lessons.ShellSort;

/// <summary>Shellsort: insertion sort over shrinking gaps, so items move long distances early.</summary>
public static class ShellSorter
{
    /// <summary>Uses Knuth's gap sequence 1, 4, 13, 40, ... (h = 3h + 1). Roughly O(n^1.5).</summary>
    public static long Sort(int[] a)
    {
        long comparisons = 0;
        int gap = 1;
        while (gap < a.Length / 3) gap = 3 * gap + 1;

        for (; gap >= 1; gap /= 3)
        {
            // A "gapped" insertion sort: every gap-th item forms its own sorted sublist
            for (int i = gap; i < a.Length; i++)
            {
                int key = a[i], j = i;
                while (j >= gap && a[j - gap] > key)
                {
                    comparisons++;
                    a[j] = a[j - gap];
                    j -= gap;
                }
                if (j >= gap) comparisons++;
                a[j] = key;
            }
        }
        return comparisons;
    }

    public static long InsertionSort(int[] a)
    {
        long comparisons = 0;
        for (int i = 1; i < a.Length; i++)
        {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { comparisons++; a[j + 1] = a[j]; j--; }
            if (j >= 0) comparisons++;
            a[j + 1] = key;
        }
        return comparisons;
    }
}

public static class Program
{
    public static void Main()
    {
        int[] small = { 35, 33, 42, 10, 14, 19, 27, 44, 26, 31 };
        ShellSorter.Sort(small);
        Console.WriteLine($"sorted: {string.Join(", ", small)}");

        var r = new Random(7);
        var data = new int[20_000];
        for (int i = 0; i < data.Length; i++) data[i] = r.Next(1_000_000);
        long shell = ShellSorter.Sort((int[])data.Clone()), ins = ShellSorter.InsertionSort((int[])data.Clone());
        Console.WriteLine($"20,000 random ints: shellsort {shell:N0} comparisons vs insertion sort {ins:N0}");
    }
}
