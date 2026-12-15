using System;

namespace Lessons.SortingBasics;

/// <summary>The building blocks every sort uses: compare, swap, and checking the result.</summary>
public static class Program
{
    static int comparisons = 0, swaps = 0;

    // Generic compare: works for any IComparable type (int, string, your own classes...)
    static bool Less<T>(T a, T b) where T : IComparable<T>
    {
        comparisons++;
        return a.CompareTo(b) < 0;
    }

    static void Swap<T>(T[] arr, int i, int j)
    {
        swaps++;
        (arr[i], arr[j]) = (arr[j], arr[i]);       // tuple swap
    }

    static bool IsSorted<T>(T[] arr) where T : IComparable<T>
    {
        for (int i = 1; i < arr.Length; i++)
            if (arr[i].CompareTo(arr[i - 1]) < 0) return false;
        return true;
    }

    // Number of out-of-order pairs. A sorted array has 0, a reversed one has n(n-1)/2.
    static int Inversions<T>(T[] arr) where T : IComparable<T>
    {
        int count = 0;
        for (int i = 0; i < arr.Length; i++)
            for (int j = i + 1; j < arr.Length; j++)
                if (arr[j].CompareTo(arr[i]) < 0) count++;
        return count;
    }

    public static void Main()
    {
        int[] nums = { 5, 2, 9, 1, 7 };
        Console.WriteLine($"[{string.Join(", ", nums)}] sorted? {IsSorted(nums)}, inversions = {Inversions(nums)}");

        // A tiny sort built only from Less() and Swap(): insertion sort
        for (int i = 1; i < nums.Length; i++)
            for (int j = i; j > 0 && Less(nums[j], nums[j - 1]); j--)
                Swap(nums, j, j - 1);

        Console.WriteLine($"[{string.Join(", ", nums)}] sorted? {IsSorted(nums)}");
        Console.WriteLine($"comparisons = {comparisons}, swaps = {swaps}");

        string[] words = { "pear", "apple", "fig" };
        Array.Sort(words, StringComparer.Ordinal);  // the built-in sort
        Console.WriteLine(string.Join(", ", words));
    }
}
