using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.BucketSort;

/// <summary>Bucket sort: spread values into buckets by range, sort each small bucket, then concatenate.</summary>
public static class BucketSorter
{
    /// <summary>Sorts doubles in [0, 1). Average O(n + k) when values are spread evenly.</summary>
    public static void Sort(double[] a, int bucketCount)
    {
        var buckets = Enumerable.Range(0, bucketCount).Select(_ => new List<double>()).ToArray();
        foreach (double x in a) buckets[(int)(x * bucketCount)].Add(x);   // which slice of [0,1)?

        int i = 0;
        foreach (var b in buckets)
        {
            InsertionSort(b);                                 // buckets are small, so this is cheap
            foreach (double x in b) a[i++] = x;
        }
    }

    private static void InsertionSort(List<double> list)
    {
        for (int i = 1; i < list.Count; i++)
        {
            double key = list[i];
            int j = i - 1;
            while (j >= 0 && list[j] > key) { list[j + 1] = list[j]; j--; }
            list[j + 1] = key;
        }
    }

    /// <summary>Integers in any range: map each value to a bucket using min and max.</summary>
    public static void SortInts(int[] a, int bucketCount)
    {
        if (a.Length == 0) return;
        int min = a.Min(), max = a.Max();
        double width = (max - min + 1) / (double)bucketCount;
        var buckets = Enumerable.Range(0, bucketCount).Select(_ => new List<int>()).ToArray();
        foreach (int x in a) buckets[(int)((x - min) / width)].Add(x);
        int i = 0;
        foreach (var b in buckets)
        {
            b.Sort();
            foreach (int x in b) a[i++] = x;
        }
    }
}

public static class Program
{
    public static void Main()
    {
        double[] d = { 0.42, 0.32, 0.23, 0.52, 0.25, 0.47, 0.51, 0.08, 0.91 };
        BucketSorter.Sort(d, 5);
        Console.WriteLine($"doubles: {string.Join(", ", d)}");
        int[] scores = { 47, 12, 85, 33, 91, 5, 60, 72, 28, 99, 51 };
        BucketSorter.SortInts(scores, 4);
        Console.WriteLine($"ints:    {string.Join(", ", scores)}");
    }
}
