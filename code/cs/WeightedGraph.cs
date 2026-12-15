using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.WeightedGraph;

/// <summary>A weighted, directed graph with Dijkstra's shortest paths and a topological sort.</summary>
public class WeightedGraph
{
    public record Edge(string To, int Weight);

    private readonly Dictionary<string, List<Edge>> _adj = new();
    public IEnumerable<string> Vertices => _adj.Keys;

    public void AddEdge(string from, string to, int weight)
    {
        if (!_adj.ContainsKey(from)) _adj[from] = new List<Edge>();
        if (!_adj.ContainsKey(to)) _adj[to] = new List<Edge>();
        _adj[from].Add(new Edge(to, weight));
    }

    /// <summary>Dijkstra: always finalize the closest unfinished vertex. Needs non-negative weights.</summary>
    public Dictionary<string, int> Dijkstra(string source, Dictionary<string, string> previous)
    {
        var dist = _adj.Keys.ToDictionary(v => v, _ => int.MaxValue);
        dist[source] = 0;
        var pq = new PriorityQueue<string, int>();          // stale entries are skipped instead of decreased
        pq.Enqueue(source, 0);
        var done = new HashSet<string>();

        while (pq.Count > 0)
        {
            string u = pq.Dequeue();
            if (!done.Add(u)) continue;                      // already finalized
            foreach (var e in _adj[u])
            {
                int candidate = dist[u] + e.Weight;
                if (candidate < dist[e.To])                  // relax the edge
                {
                    dist[e.To] = candidate;
                    previous[e.To] = u;
                    pq.Enqueue(e.To, candidate);
                }
            }
        }
        return dist;
    }

    public static List<string> PathTo(string target, Dictionary<string, string> previous)
    {
        var path = new List<string> { target };
        while (previous.TryGetValue(path[^1], out var p)) path.Add(p);
        path.Reverse();
        return path;
    }

    /// <summary>Kahn's algorithm: repeatedly take a vertex with no incoming edges. Fails if there is a cycle.</summary>
    public List<string> TopologicalSort()
    {
        var inDegree = _adj.Keys.ToDictionary(v => v, _ => 0);
        foreach (var edges in _adj.Values) foreach (var e in edges) inDegree[e.To]++;

        var ready = new Queue<string>(inDegree.Where(kv => kv.Value == 0).Select(kv => kv.Key));
        var order = new List<string>();
        while (ready.Count > 0)
        {
            string v = ready.Dequeue();
            order.Add(v);
            foreach (var e in _adj[v]) if (--inDegree[e.To] == 0) ready.Enqueue(e.To);
        }
        if (order.Count != _adj.Count) throw new InvalidOperationException("graph has a cycle");
        return order;
    }
}

public static class Program
{
    public static void Main()
    {
        var g = new WeightedGraph();
        g.AddEdge("S", "A", 4); g.AddEdge("S", "B", 1); g.AddEdge("B", "A", 2); g.AddEdge("A", "C", 1);
        g.AddEdge("B", "D", 5); g.AddEdge("C", "D", 3); g.AddEdge("C", "T", 6); g.AddEdge("D", "T", 2);

        var previous = new Dictionary<string, string>();
        var dist = g.Dijkstra("S", previous);
        foreach (var v in g.Vertices)
            Console.WriteLine($"S -> {v}: {dist[v]}  via {string.Join(" -> ", WeightedGraph.PathTo(v, previous))}");

        Console.WriteLine($"topological order: {string.Join(", ", g.TopologicalSort())}");
    }
}
