using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.ComparableDemo;

/// <summary>Give a type a natural order by implementing IComparable&lt;T&gt;.</summary>
public sealed class AppVersion : IComparable<AppVersion>, IEquatable<AppVersion>
{
    public int Major { get; }
    public int Minor { get; }
    public int Patch { get; }

    public AppVersion(string s)
    {
        var p = s.Split('.').Select(int.Parse).ToArray();
        (Major, Minor, Patch) = (p[0], p[1], p[2]);
    }

    // negative: this comes first; 0: equal; positive: this comes after
    public int CompareTo(AppVersion? o)
    {
        if (o is null) return 1;                              // by convention, null sorts first
        int c = Major.CompareTo(o.Major);                     // not Major - o.Major: that can overflow
        if (c != 0) return c;
        c = Minor.CompareTo(o.Minor);
        return c != 0 ? c : Patch.CompareTo(o.Patch);
    }

    public bool Equals(AppVersion? o) => o is not null && CompareTo(o) == 0;   // agrees with CompareTo
    public override bool Equals(object? obj) => Equals(obj as AppVersion);
    public override int GetHashCode() => HashCode.Combine(Major, Minor, Patch);
    public override string ToString() => $"{Major}.{Minor}.{Patch}";

    public static bool operator <(AppVersion a, AppVersion b) => a.CompareTo(b) < 0;
    public static bool operator >(AppVersion a, AppVersion b) => a.CompareTo(b) > 0;
}

public static class Program
{
    // Generic code can rely on the natural order through a constraint
    static T Max<T>(IEnumerable<T> items) where T : IComparable<T>
    {
        T best = items.First();
        foreach (var x in items) if (x.CompareTo(best) > 0) best = x;
        return best;
    }

    public static void Main()
    {
        var versions = new[] { "1.10.0", "1.2.9", "2.0.0", "1.2.10", "0.9.1" }.Select(s => new AppVersion(s)).ToList();
        versions.Sort();                                      // uses CompareTo
        Console.WriteLine($"sorted:    {string.Join(", ", versions)}   (as strings, 1.10.0 would wrongly come before 1.2.9)");
        Console.WriteLine($"newest:    {Max(versions)}");
        Console.WriteLine($"SortedSet: {string.Join(", ", new SortedSet<AppVersion>(versions).Reverse())}");
        Console.WriteLine($"operators: 1.2.9 < 1.10.0? {new AppVersion("1.2.9") < new AppVersion("1.10.0")}");
    }
}
