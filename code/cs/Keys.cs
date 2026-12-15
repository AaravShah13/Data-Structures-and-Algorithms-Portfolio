using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.Keys;

// BAD: no Equals/GetHashCode, so two equal-looking points are different keys
public class BadPoint
{
    public int X, Y;
    public BadPoint(int x, int y) { X = x; Y = y; }
}

// GOOD (by hand): read-only fields, Equals and GetHashCode agree
public sealed class Point : IEquatable<Point>
{
    public int X { get; }
    public int Y { get; }
    public Point(int x, int y) { X = x; Y = y; }
    public bool Equals(Point? other) => other is not null && other.X == X && other.Y == Y;
    public override bool Equals(object? obj) => Equals(obj as Point);
    public override int GetHashCode() => HashCode.Combine(X, Y);   // equal points -> equal hashes
}

// GOOD (easy): a record struct generates equality and hashing, and is immutable
public readonly record struct Cell(int Row, int Col);

// A mutable key: changing it after insertion "loses" it inside the dictionary
public class MutableKey
{
    public int Id;
    public MutableKey(int id) => Id = id;
    public override bool Equals(object? obj) => obj is MutableKey m && m.Id == Id;
    public override int GetHashCode() => Id.GetHashCode();
}

public static class Program
{
    public static void Main()
    {
        var bad = new Dictionary<BadPoint, string> { [new BadPoint(1, 2)] = "treasure" };
        Console.WriteLine($"BadPoint lookup found? {bad.ContainsKey(new BadPoint(1, 2))}   (compares references)");

        var good = new Dictionary<Point, string> { [new Point(1, 2)] = "treasure" };
        Console.WriteLine($"Point lookup:    {good[new Point(1, 2)]}");

        var visited = new HashSet<Cell> { new(0, 0), new(0, 1) };
        Console.WriteLine($"record key: visited (0,1)? {visited.Contains(new Cell(0, 1))}");

        var map = new Dictionary<MutableKey, string>();
        var k = new MutableKey(7);
        map[k] = "seven";
        k.Id = 8;                                                   // DON'T do this
        Console.WriteLine($"after mutating the key: has 8? {map.ContainsKey(new MutableKey(8))}, has 7? {map.ContainsKey(new MutableKey(7))}, but Count = {map.Count}");

        // Composite keys for sorting: compare field by field
        var cells = new[] { new Cell(2, 1), new Cell(0, 5), new Cell(2, 0), new Cell(0, 1) };
        var sorted = cells.OrderBy(c => c.Row).ThenBy(c => c.Col);
        Console.WriteLine($"cells sorted by (row, col): {string.Join(" ", sorted.Select(c => $"({c.Row},{c.Col})"))}");
    }
}
