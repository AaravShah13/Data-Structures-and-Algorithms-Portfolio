using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.KeyedComparison;

/// <summary>Natural order comes from IComparable&lt;T&gt;: here, by name.</summary>
public record Student(string Name, int Grade, double Gpa) : IComparable<Student>
{
    public int CompareTo(Student? other) => string.CompareOrdinal(Name, other?.Name);
}

public static class Sorting
{
    /// <summary>A generic insertion sort that takes the comparison as a parameter.</summary>
    public static void Sort<T>(IList<T> list, Comparison<T> cmp)
    {
        for (int i = 1; i < list.Count; i++)
        {
            T key = list[i];
            int j = i - 1;
            while (j >= 0 && cmp(list[j], key) > 0) { list[j + 1] = list[j]; j--; }
            list[j + 1] = key;
        }
    }

    /// <summary>Sort by a key extracted from each item: e.g. SortByKey(list, s =&gt; s.Gpa).</summary>
    public static void SortByKey<T, TKey>(IList<T> list, Func<T, TKey> key) where TKey : IComparable<TKey>
        => Sort(list, (a, b) => key(a).CompareTo(key(b)));
}

public static class Program
{
    static string Names(IEnumerable<Student> s) => string.Join(", ", s.Select(x => x.Name));

    public static void Main()
    {
        var s = new List<Student>
        {
            new("Maya", 11, 3.9), new("Leo", 10, 3.4), new("Ivy", 11, 3.4), new("Omar", 12, 3.7), new("Ben", 10, 3.9),
        };

        Sorting.Sort(s, (a, b) => a.CompareTo(b));
        Console.WriteLine($"by name (IComparable):  {Names(s)}");

        Sorting.SortByKey(s, x => x.Gpa);
        Console.WriteLine($"by GPA (key function):  {Names(s)}");

        // Multi-key: grade ascending, then GPA descending, then name
        Sorting.Sort(s, (a, b) =>
        {
            int c = a.Grade.CompareTo(b.Grade);
            if (c != 0) return c;
            c = b.Gpa.CompareTo(a.Gpa);                 // reversed for descending
            return c != 0 ? c : string.CompareOrdinal(a.Name, b.Name);
        });
        foreach (var st in s) Console.WriteLine($"  grade {st.Grade}  gpa {st.Gpa}  {st.Name}");

        // LINQ does the same thing declaratively (and OrderBy is stable)
        var linq = s.OrderBy(x => x.Grade).ThenByDescending(x => x.Gpa).ThenBy(x => x.Name);
        Console.WriteLine($"LINQ OrderBy/ThenBy:    {Names(linq)}");
    }
}
