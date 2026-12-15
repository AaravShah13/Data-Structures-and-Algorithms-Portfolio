using System;

namespace Lessons.BubbleSort;

/// <summary>Bubble sort: swap neighbours that are out of order until a pass makes no swaps.</summary>
public static class BubbleSorter
{
    public static void Sort<T>(T[] arr) where T : IComparable<T>
    {
        int n = arr.Length;
        for (int pass = 0; pass < n - 1; pass++)
        {
            bool swapped = false;
            // After each pass the largest remaining item is at the end, so stop earlier each time.
            for (int j = 0; j < n - 1 - pass; j++)
            {
                if (arr[j].CompareTo(arr[j + 1]) > 0)
                {
                    (arr[j], arr[j + 1]) = (arr[j + 1], arr[j]);
                    swapped = true;
                }
            }
            if (!swapped) return;   // no swaps means already sorted: best case O(n)
        }
    }
}

public static class Program
{
    public static void Main()
    {
        int[] nums = { 64, 34, 25, 12, 22, 11, 90 };
        Console.WriteLine("Before: " + string.Join(", ", nums));
        BubbleSorter.Sort(nums);
        Console.WriteLine("After:  " + string.Join(", ", nums));

        string[] names = { "Zoe", "Ava", "Maya", "Leo" };
        BubbleSorter.Sort(names);
        Console.WriteLine("Names:  " + string.Join(", ", names));
    }
}
