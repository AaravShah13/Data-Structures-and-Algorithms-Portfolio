using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.ComparerDemo;

public record Song(string Title, string Artist, int Seconds, int Plays);

/// <summary>A comparer written as a full class.</summary>
public class ByLength : IComparer<Song>
{
    public int Compare(Song? a, Song? b) => a!.Seconds.CompareTo(b!.Seconds);
}

/// <summary>An IComparer is a separate ordering object: sort the same class many different ways.</summary>
public static class Program
{
    static string Titles(IEnumerable<Song> s) => string.Join(", ", s.Select(x => x.Title));

    public static void Main()
    {
        var songs = new List<Song>
        {
            new("Orbit", "Nova", 214, 900), new("Echo", "Lumen", 187, 1500),
            new("Drift", "Nova", 241, 1500), new("Pulse", "Arc", 199, 300),
        };

        songs.Sort(new ByLength());
        Console.WriteLine($"by length:  {Titles(songs)}");

        songs.Sort(Comparer<Song>.Create((a, b) => string.CompareOrdinal(a.Title, b.Title)));   // from a lambda
        Console.WriteLine($"by title:   {Titles(songs)}");

        var top = songs.OrderByDescending(s => s.Plays).ThenBy(s => s.Title);                    // LINQ
        Console.WriteLine($"top plays:  {Titles(top)}");

        var byArtist = songs.OrderBy(s => s.Artist).ThenByDescending(s => s.Seconds);
        Console.WriteLine($"by artist, longest first: {Titles(byArtist)}");

        // Comparers also configure sorted collections and priority queues
        var caseless = new SortedDictionary<string, int>(StringComparer.OrdinalIgnoreCase)
        {
            ["banana"] = 1, ["Apple"] = 2, ["cherry"] = 3, ["APPLE"] = 4,
        };
        Console.WriteLine($"case-insensitive SortedDictionary: {string.Join(", ", caseless.Select(kv => $"{kv.Key}={kv.Value}"))}");

        var shortestFirst = new PriorityQueue<Song, Song>(new ByLength());
        foreach (var s in songs) shortestFirst.Enqueue(s, s);
        Console.WriteLine($"PriorityQueue Dequeue: {shortestFirst.Dequeue().Title}");
    }
}
