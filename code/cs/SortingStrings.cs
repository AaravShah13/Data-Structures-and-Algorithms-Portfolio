using System;
using System.Collections.Generic;

namespace Lessons.SortingStrings;

/// <summary>Sorting text: comparisons, ignoring case, and sorting by a custom rule.</summary>
public static class Program
{
    // Insertion sort that takes a comparer, so callers choose the ordering.
    static void Sort(string[] arr, IComparer<string> cmp)
    {
        for (int i = 1; i < arr.Length; i++)
        {
            string key = arr[i];
            int j = i - 1;
            while (j >= 0 && cmp.Compare(arr[j], key) > 0)
            {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
    }

    public static void Main()
    {
        // CompareOrdinal compares character codes, the same on every computer.
        Console.WriteLine($"CompareOrdinal(\"apple\", \"banana\") = {string.CompareOrdinal("apple", "banana")}");
        Console.WriteLine($"CompareOrdinal(\"car\", \"card\")     = {string.CompareOrdinal("car", "card")}");
        Console.WriteLine($"CompareOrdinal(\"Zebra\", \"apple\")  = {string.CompareOrdinal("Zebra", "apple")}");

        string[] words = { "pear", "Apple", "banana", "apple", "Cherry" };

        var a = (string[])words.Clone();
        Sort(a, StringComparer.Ordinal);                       // by character codes
        Console.WriteLine("Ordinal (case-sensitive): " + string.Join(", ", a));

        var b = (string[])words.Clone();
        Sort(b, StringComparer.OrdinalIgnoreCase);             // ignore case
        Console.WriteLine("Ignoring case:            " + string.Join(", ", b));

        var c = (string[])words.Clone();
        Sort(c, Comparer<string>.Create((x, y) =>              // by length, then alphabetically
        {
            int byLength = x.Length.CompareTo(y.Length);
            return byLength != 0 ? byLength : StringComparer.OrdinalIgnoreCase.Compare(x, y);
        }));
        Console.WriteLine("By length, then A-Z:      " + string.Join(", ", c));
    }
}
