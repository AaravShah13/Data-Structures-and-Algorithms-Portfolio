using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.KeyValuePairDemo;

/// <summary>KeyValuePair&lt;TKey, TValue&gt; holds one key and its value: what you get when you loop over a dictionary.</summary>
public static class Program
{
    public static void Main()
    {
        var stock = new SortedDictionary<string, int> { ["apples"] = 12, ["pears"] = 0, ["kiwis"] = 30, ["plums"] = 7 };

        foreach (KeyValuePair<string, int> kv in stock)
            Console.WriteLine($"  {kv.Key} -> {kv.Value}");

        foreach (var (name, count) in stock)                 // deconstruction
            if (count == 0) Console.WriteLine($"  out of stock: {name}");

        // KeyValuePair is a read-only struct: change values through the dictionary, not the pair
        foreach (var key in stock.Keys.ToList()) stock[key]++;
        Console.WriteLine($"restocked: {string.Join(", ", stock)}");

        var pair = KeyValuePair.Create("mangos", 5);
        Console.WriteLine($"standalone pair: {pair}");

        // Sort entries by value (sorted dictionaries sort by key)
        var byCount = stock.OrderByDescending(kv => kv.Value);
        Console.WriteLine($"by count, high to low: {string.Join(", ", byCount)}");

        // A list of pairs allows duplicate keys, unlike a dictionary
        var scores = new List<KeyValuePair<string, int>> { new("Ava", 90), new("Ben", 85), new("Ava", 95) };
        var best = scores.GroupBy(kv => kv.Key).ToDictionary(g => g.Key, g => g.Max(kv => kv.Value));
        Console.WriteLine($"best score each: {string.Join(", ", best)}");
    }
}
