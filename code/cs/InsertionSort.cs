using System;

namespace Lessons.InsertionSort;

/// <summary>Insertion sort: grow a sorted part by sliding each new item left into place.</summary>
public static class InsertionSorter
{
    public static void Sort<T>(T[] arr) where T : IComparable<T>
    {
        for (int i = 1; i < arr.Length; i++)
        {
            T key = arr[i];                 // the item to insert
            int j = i - 1;
            // Shift bigger items one step right to open a gap for key
            while (j >= 0 && arr[j].CompareTo(key) > 0)
            {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;               // drop key into the gap
        }
    }
}

public static class Program
{
    public static void Main()
    {
        int[] nums = { 12, 11, 13, 5, 6 };
        Console.WriteLine("Before: " + string.Join(", ", nums));
        InsertionSorter.Sort(nums);
        Console.WriteLine("After:  " + string.Join(", ", nums));

        int[] nearly = { 1, 2, 4, 3, 5, 6 };   // nearly sorted: only one shift needed
        InsertionSorter.Sort(nearly);
        Console.WriteLine("Nearly sorted input: " + string.Join(", ", nearly));
    }
}
