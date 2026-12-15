using System;
using System.Collections.Generic;

namespace Lessons.BellmanFord;

/// <summary>Bellman-Ford: shortest paths that allow negative edge weights, and detect negative cycles. O(V * E).</summary>
public static class ShortestPaths
{
    public record Edge(int From, int To, int Weight);

    /// <summary>Returns distances from source, or null if a negative cycle is reachable.</summary>
    public static long[]? BellmanFord(int vertices, List<Edge> edges, int source, int[] previous)
    {
        const long Inf = long.MaxValue / 4;
        var dist = new long[vertices];
        Array.Fill(dist, Inf);
        Array.Fill(previous, -1);
        dist[source] = 0;

        // A shortest path uses at most V-1 edges, so V-1 rounds of relaxing every edge is enough
        for (int round = 1; round < vertices; round++)
        {
            bool changed = false;
            foreach (var e in edges)
            {
                if (dist[e.From] != Inf && dist[e.From] + e.Weight < dist[e.To])
                {
                    dist[e.To] = dist[e.From] + e.Weight;
                    previous[e.To] = e.From;
                    changed = true;
                }
            }
            if (!changed) break;                          // early exit: nothing improved
        }

        // One more round: if anything still improves, there is a negative cycle
        foreach (var e in edges)
            if (dist[e.From] != Inf && dist[e.From] + e.Weight < dist[e.To]) return null;
        return dist;
    }
}

public static class Program
{
    public static void Main()
    {
        string[] names = { "S", "A", "B", "C", "D" };
        var edges = new List<ShortestPaths.Edge>
        {
            new(0, 1, 6), new(0, 2, 7), new(1, 3, 5), new(1, 4, -4),
            new(2, 3, -3), new(2, 4, 9), new(3, 1, -2), new(4, 3, 7),
        };

        var previous = new int[names.Length];
        var dist = ShortestPaths.BellmanFord(names.Length, edges, 0, previous)!;
        for (int v = 0; v < names.Length; v++)
        {
            var path = new List<string>();
            for (int p = v; p != -1; p = previous[p]) path.Insert(0, names[p]);
            Console.WriteLine($"S -> {names[v]}: {dist[v]}  via {string.Join(" -> ", path)}");
        }

        edges.Add(new(4, 0, -5));                          // creates the cycle S -> A -> D -> S with total -3
        bool cycle = ShortestPaths.BellmanFord(names.Length, edges, 0, previous) == null;
        Console.WriteLine($"after adding D -> S (-5): {(cycle ? "negative cycle detected!" : "no cycle")}");
    }
}
