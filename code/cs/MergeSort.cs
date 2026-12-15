using System;
using System.Diagnostics;

namespace Lessons.MergeSort;

/// <summary>Merge sort: split in half, sort each half recursively, merge the sorted halves.</summary>
public static class MergeSorter
{
    public static void Sort(int[] arr)
    {
        var temp = new int[arr.Length];            // one shared buffer, allocated once
        Sort(arr, temp, 0, arr.Length - 1);
    }

    private static void Sort(int[] arr, int[] temp, int lo, int hi)
    {
        if (lo >= hi) return;                      // 0 or 1 items: already sorted
        int mid = lo + (hi - lo) / 2;
        Sort(arr, temp, lo, mid);                  // sort left half
        Sort(arr, temp, mid + 1, hi);              // sort right half
        Merge(arr, temp, lo, mid, hi);             // combine
    }

    // Merge two sorted runs arr[lo..mid] and arr[mid+1..hi]
    private static void Merge(int[] arr, int[] temp, int lo, int mid, int hi)
    {
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi)
            temp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];   // <= keeps it stable
        while (i <= mid) temp[k++] = arr[i++];     // copy leftovers
        while (j <= hi) temp[k++] = arr[j++];
        Array.Copy(temp, lo, arr, lo, hi - lo + 1);
    }

    // Bottom-up version: no recursion. Merge runs of size 1, then 2, 4, 8...
    public static void SortBottomUp(int[] arr)
    {
        int n = arr.Length;
        var temp = new int[n];
        for (int width = 1; width < n; width *= 2)
            for (int lo = 0; lo < n - width; lo += 2 * width)
                Merge(arr, temp, lo, lo + width - 1, Math.Min(lo + 2 * width - 1, n - 1));
    }
}

public static class Program
{
    public static void Main()
    {
        int[] a = { 38, 27, 43, 3, 9, 82, 10 };
        MergeSorter.Sort(a);
        Console.WriteLine("top-down:  " + string.Join(", ", a));

        int[] b = { 5, 1, 4, 2, 8, 0, 2, 9, 7 };
        MergeSorter.SortBottomUp(b);
        Console.WriteLine("bottom-up: " + string.Join(", ", b));

        var rng = new Random(1);
        var big = new int[1_000_000];
        for (int i = 0; i < big.Length; i++) big[i] = rng.Next(1_000_000);
        var sw = Stopwatch.StartNew();
        MergeSorter.Sort(big);
        Console.WriteLine($"sorted 1,000,000 numbers in {sw.ElapsedMilliseconds} ms");
    }
}
