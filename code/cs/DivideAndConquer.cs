using System;

namespace Lessons.DivideAndConquer;

/// <summary>Divide and conquer: split the problem, solve the halves recursively, combine.</summary>
public static class Program
{
    // Recursive binary search: only one half can contain the target.
    static int BinarySearch(int[] a, int target, int lo, int hi)
    {
        if (lo > hi) return -1;                                  // base case: empty range
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;                        // base case: found
        return target < a[mid]
            ? BinarySearch(a, target, lo, mid - 1)
            : BinarySearch(a, target, mid + 1, hi);
    }

    // Maximum by divide and conquer: max of the left half vs max of the right half.
    static int Max(int[] a, int lo, int hi)
    {
        if (lo == hi) return a[lo];
        int mid = (lo + hi) / 2;
        return Math.Max(Max(a, lo, mid), Max(a, mid + 1, hi));   // conquer each half, combine
    }

    static int Count(int[] a, int value, int lo, int hi)
    {
        if (lo > hi) return 0;
        if (lo == hi) return a[lo] == value ? 1 : 0;
        int mid = (lo + hi) / 2;
        return Count(a, value, lo, mid) + Count(a, value, mid + 1, hi);
    }

    public static void Main()
    {
        int[] sorted = { 2, 5, 8, 12, 16, 23, 38, 56, 72, 91 };
        Console.WriteLine($"BinarySearch(23) -> index {BinarySearch(sorted, 23, 0, sorted.Length - 1)}");
        Console.WriteLine($"BinarySearch(7)  -> index {BinarySearch(sorted, 7, 0, sorted.Length - 1)}");

        int[] data = { 14, 3, 77, 21, 9, 77, 40 };
        Console.WriteLine($"max = {Max(data, 0, data.Length - 1)}");
        Console.WriteLine($"count of 77 = {Count(data, 77, 0, data.Length - 1)}");
    }
}
