using System;
using System.Collections.Generic;

namespace Lessons.Generics;

// A generic class: T is a placeholder for whatever type the user picks.
public class Box<T>
{
    public T Value { get; set; }
    public Box(T value) => Value = value;
}

// A generic record with two type parameters
public record Pair<TFirst, TSecond>(TFirst First, TSecond Second);

public static class Program
{
    // A constrained generic method: T must be IComparable<T> so we can compare items.
    static T Max<T>(IList<T> items) where T : IComparable<T>
    {
        if (items.Count == 0) throw new ArgumentException("empty list");
        T best = items[0];
        foreach (T item in items) if (item.CompareTo(best) > 0) best = item;
        return best;
    }

    // Other constraints: where T : class, struct, new(), or an interface
    static T MakeDefault<T>() where T : new() => new T();

    public static void Main()
    {
        var name = new Box<string>("Ava");
        var age = new Box<int>(17);            // C# allows Box<int>: no boxing, real generic types
        // name.Value = 42;                    // compile error: that's the point of generics!
        Console.WriteLine($"{name.Value} is {age.Value}");

        var score = new Pair<string, double>("Leo", 93.5);
        Console.WriteLine($"{score.First} scored {score.Second}");

        Console.WriteLine($"max of numbers: {Max(new List<int> { 4, 19, 7 })}");
        Console.WriteLine($"max of words:   {Max(new[] { "pear", "apple", "zucchini" })}");
        Console.WriteLine($"new List via new(): count = {MakeDefault<List<int>>().Count}");
    }
}
