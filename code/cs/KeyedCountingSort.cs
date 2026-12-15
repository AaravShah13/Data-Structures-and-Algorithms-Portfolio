using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.KeyedCountingSort;

public record Order(string Id, int Priority, int Zip);

/// <summary>Counting sort and radix sort on objects, using an integer key pulled from each object.</summary>
public static class KeyedSorts
{
    /// <summary>Stable counting sort of objects by a small integer key in [0, maxKey]. O(n + k).</summary>
    public static T[] CountingSort<T>(IReadOnlyList<T> items, Func<T, int> key, int maxKey)
    {
        var count = new int[maxKey + 2];
        foreach (var item in items) count[key(item) + 1]++;
        for (int k = 1; k < count.Length; k++) count[k] += count[k - 1];      // starting positions
        var output = new T[items.Count];
        foreach (var item in items) output[count[key(item)]++] = item;       // stable: left to right
        return output;
    }

    /// <summary>LSD radix sort of objects by a non-negative int key, one decimal digit per pass.</summary>
    public static T[] RadixSort<T>(IReadOnlyList<T> items, Func<T, int> key)
    {
        int max = items.Count == 0 ? 0 : items.Max(key);
        IReadOnlyList<T> cur = items;
        for (int place = 1; max / place > 0; place *= 10)
        {
            int p = place;
            cur = CountingSort(cur, item => key(item) / p % 10, 9);          // digit is the key
        }
        return cur.ToArray();
    }
}

public static class Program
{
    public static void Main()
    {
        var orders = new List<Order>
        {
            new("A1", 2, 94110), new("B2", 0, 10001), new("C3", 1, 60601),
            new("D4", 2, 10001), new("E5", 0, 94110), new("F6", 1, 30301),
        };

        Console.WriteLine("by priority (0 = urgent), stable:");
        foreach (var o in KeyedSorts.CountingSort(orders, o => o.Priority, 2)) Console.WriteLine($"  {o}");

        Console.WriteLine("by zip code (radix sort):");
        foreach (var o in KeyedSorts.RadixSort(orders, o => o.Zip)) Console.WriteLine($"  {o}");
    }
}
