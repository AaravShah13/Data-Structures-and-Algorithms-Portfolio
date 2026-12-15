using System;

namespace Lessons.SelectionSort;

/// <summary>Selection sort: repeatedly select the smallest remaining item and swap it into place.</summary>
public static class SelectionSorter
{
    public static void Sort<T>(T[] arr) where T : IComparable<T>
    {
        int n = arr.Length;
        for (int i = 0; i < n - 1; i++)
        {
            int min = i;                                   // index of smallest seen so far
            for (int j = i + 1; j < n; j++)
            {
                if (arr[j].CompareTo(arr[min]) < 0) min = j;
            }
            if (min != i) (arr[i], arr[min]) = (arr[min], arr[i]);   // at most n-1 swaps
        }
    }
}

public static class Program
{
    public static void Main()
    {
        int[] nums = { 29, 10, 14, 37, 13 };
        Console.WriteLine("Before: " + string.Join(", ", nums));
        SelectionSorter.Sort(nums);
        Console.WriteLine("After:  " + string.Join(", ", nums));
    }
}
