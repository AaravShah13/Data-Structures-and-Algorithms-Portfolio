using System;
using System.Collections.Generic;

namespace Lessons.WhyDataStructures;

/// <summary>Why data structures matter: three ways to find a number, and how many steps each takes.</summary>
public static class Program
{
    // Check items one by one. Works on any list, sorted or not.
    static int LinearSearch(int[] items, int target, ref int steps)
    {
        for (int i = 0; i < items.Length; i++)
        {
            steps++;
            if (items[i] == target) return i;
        }
        return -1;
    }

    // Only works on sorted data: look at the middle, throw away half.
    static int BinarySearch(int[] sorted, int target, ref int steps)
    {
        int lo = 0, hi = sorted.Length - 1;
        while (lo <= hi)
        {
            steps++;
            int mid = lo + (hi - lo) / 2;            // avoids overflow of (lo + hi)
            if (sorted[mid] == target) return mid;
            if (sorted[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    public static void Main()
    {
        int n = 1_000_000;
        int[] data = new int[n];
        for (int i = 0; i < n; i++) data[i] = i * 2;       // sorted even numbers
        int target = data[n - 10];

        int s1 = 0, s2 = 0;
        LinearSearch(data, target, ref s1);
        BinarySearch(data, target, ref s2);

        var set = new HashSet<int>(data);                  // a hash table
        bool found = set.Contains(target);                 // about 1 step

        Console.WriteLine($"Searching 1,000,000 items for {target}");
        Console.WriteLine($"Linear search steps: {s1}");
        Console.WriteLine($"Binary search steps: {s2}");
        Console.WriteLine($"HashSet lookup:      ~1 step (found = {found})");
    }
}
