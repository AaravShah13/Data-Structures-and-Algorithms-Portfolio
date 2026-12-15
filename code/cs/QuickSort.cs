using System;

namespace Lessons.QuickSort;

/// <summary>Quick sort: partition around a pivot, then sort each side.</summary>
public static class QuickSorter
{
    private static readonly Random Rng = new();

    public static void Sort(int[] arr) => Sort(arr, 0, arr.Length - 1);

    private static void Sort(int[] arr, int lo, int hi)
    {
        if (lo >= hi) return;
        int p = Partition(arr, lo, hi);            // pivot lands at its final index p
        Sort(arr, lo, p - 1);
        Sort(arr, p + 1, hi);
    }

    // Lomuto partition with a random pivot (avoids the O(n^2) sorted-input trap)
    private static int Partition(int[] arr, int lo, int hi)
    {
        int r = Rng.Next(lo, hi + 1);
        (arr[r], arr[hi]) = (arr[hi], arr[r]);     // move the random pivot to the end
        int pivot = arr[hi];
        int i = lo;                                // arr[lo..i-1] are all < pivot
        for (int j = lo; j < hi; j++)
        {
            if (arr[j] < pivot) { (arr[i], arr[j]) = (arr[j], arr[i]); i++; }
        }
        (arr[i], arr[hi]) = (arr[hi], arr[i]);     // pivot goes right after the smaller items
        return i;
    }

    // Quickselect: find the k-th smallest in O(n) on average, using the same partition
    public static int Quickselect(int[] arr, int k)
    {
        int lo = 0, hi = arr.Length - 1;
        while (true)
        {
            int p = Partition(arr, lo, hi);
            if (p == k) return arr[p];
            if (k < p) hi = p - 1; else lo = p + 1;
        }
    }
}

public static class Program
{
    public static void Main()
    {
        int[] a = { 10, 80, 30, 90, 40, 50, 70 };
        QuickSorter.Sort(a);
        Console.WriteLine("sorted: " + string.Join(", ", a));

        var sortedInput = new int[100_000];
        for (int i = 0; i < sortedInput.Length; i++) sortedInput[i] = i;
        QuickSorter.Sort(sortedInput);              // fine thanks to the random pivot
        Console.WriteLine("already-sorted input of 100,000 handled fine");

        int[] b = { 7, 2, 9, 4, 1, 8 };
        Console.WriteLine($"median (3rd smallest, index 2) = {QuickSorter.Quickselect(b, 2)}");
    }
}
