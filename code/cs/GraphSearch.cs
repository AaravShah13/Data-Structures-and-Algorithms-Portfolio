using System;
using System.Collections.Generic;

namespace Lessons.GraphSearch;

/// <summary>Breadth-first and depth-first search on an unweighted, undirected graph.</summary>
public class Graph
{
    private readonly SortedDictionary<int, List<int>> _adj = new();

    public void AddEdge(int u, int v)
    {
        if (!_adj.ContainsKey(u)) _adj[u] = new List<int>();
        if (!_adj.ContainsKey(v)) _adj[v] = new List<int>();
        _adj[u].Add(v);
        _adj[v].Add(u);
    }

    public IReadOnlyList<int> Neighbors(int v) => _adj.TryGetValue(v, out var l) ? l : new List<int>();

    /// <summary>BFS visits vertices in rings of increasing distance, using a queue.</summary>
    public List<int> Bfs(int start)
    {
        var order = new List<int>();
        var seen = new HashSet<int> { start };
        var queue = new Queue<int>();
        queue.Enqueue(start);
        while (queue.Count > 0)
        {
            int v = queue.Dequeue();
            order.Add(v);
            foreach (int w in Neighbors(v))
                if (seen.Add(w)) queue.Enqueue(w);              // mark when enqueued, not when visited
        }
        return order;
    }

    /// <summary>DFS goes as deep as possible before backing up (recursive version).</summary>
    public List<int> Dfs(int start)
    {
        var order = new List<int>();
        Dfs(start, new HashSet<int>(), order);
        return order;
    }

    private void Dfs(int v, HashSet<int> seen, List<int> order)
    {
        seen.Add(v);
        order.Add(v);
        foreach (int w in Neighbors(v)) if (!seen.Contains(w)) Dfs(w, seen, order);
    }

    /// <summary>DFS with an explicit stack: same idea, no recursion limit.</summary>
    public List<int> DfsIterative(int start)
    {
        var order = new List<int>();
        var seen = new HashSet<int>();
        var stack = new Stack<int>();
        stack.Push(start);
        while (stack.Count > 0)
        {
            int v = stack.Pop();
            if (!seen.Add(v)) continue;
            order.Add(v);
            var ns = Neighbors(v);
            for (int i = ns.Count - 1; i >= 0; i--) if (!seen.Contains(ns[i])) stack.Push(ns[i]);
        }
        return order;
    }

    /// <summary>In an unweighted graph BFS finds a shortest path (fewest edges).</summary>
    public List<int> ShortestPath(int from, int to)
    {
        var cameFrom = new Dictionary<int, int> { [from] = from };
        var queue = new Queue<int>();
        queue.Enqueue(from);
        while (queue.Count > 0)
        {
            int v = queue.Dequeue();
            if (v == to) break;
            foreach (int w in Neighbors(v))
                if (cameFrom.TryAdd(w, v)) queue.Enqueue(w);
        }
        if (!cameFrom.ContainsKey(to)) return new List<int>();   // unreachable
        var path = new List<int> { to };
        while (path[^1] != from) path.Add(cameFrom[path[^1]]);  // walk back
        path.Reverse();
        return path;
    }

    /// <summary>Count connected components by starting a search from every unvisited vertex.</summary>
    public int CountComponents()
    {
        var seen = new HashSet<int>();
        int count = 0;
        foreach (int v in _adj.Keys)
        {
            if (seen.Contains(v)) continue;
            count++;
            seen.UnionWith(Bfs(v));
        }
        return count;
    }
}

public static class Program
{
    public static void Main()
    {
        var g = new Graph();
        int[][] edges = { new[] { 0, 1 }, new[] { 0, 2 }, new[] { 1, 3 }, new[] { 1, 4 }, new[] { 2, 5 }, new[] { 4, 6 }, new[] { 5, 6 }, new[] { 7, 8 } };
        foreach (var e in edges) g.AddEdge(e[0], e[1]);
        Console.WriteLine($"BFS from 0:         {string.Join(", ", g.Bfs(0))}");
        Console.WriteLine($"DFS from 0:         {string.Join(", ", g.Dfs(0))}");
        Console.WriteLine($"DFS (stack) from 0: {string.Join(", ", g.DfsIterative(0))}");
        Console.WriteLine($"shortest 0 -> 6:    {string.Join(" -> ", g.ShortestPath(0, 6))}");
        Console.WriteLine($"path 0 -> 8:        [{string.Join(", ", g.ShortestPath(0, 8))}] (different component)");
        Console.WriteLine($"components:         {g.CountComponents()}");
    }
}
