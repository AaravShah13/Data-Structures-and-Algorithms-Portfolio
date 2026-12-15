using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.UnionFind;

/// <summary>Union-Find (disjoint set union) with path compression and union by rank.</summary>
public class DisjointSet
{
    private readonly int[] _parent;
    private readonly int[] _rank;
    public int SetCount { get; private set; }

    public DisjointSet(int n)
    {
        _parent = Enumerable.Range(0, n).ToArray();      // everyone starts as their own root
        _rank = new int[n];
        SetCount = n;
    }

    /// <summary>Follow parents to the root; point every visited node straight at the root on the way back.</summary>
    public int Find(int x)
    {
        if (_parent[x] != x) _parent[x] = Find(_parent[x]);   // path compression
        return _parent[x];
    }

    /// <summary>Merge the sets holding a and b. Returns false if they were already together.</summary>
    public bool Union(int a, int b)
    {
        int ra = Find(a), rb = Find(b);
        if (ra == rb) return false;
        if (_rank[ra] < _rank[rb]) (ra, rb) = (rb, ra);       // attach the shorter tree under the taller
        _parent[rb] = ra;
        if (_rank[ra] == _rank[rb]) _rank[ra]++;
        SetCount--;
        return true;
    }

    public bool Connected(int a, int b) => Find(a) == Find(b);
}

public static class Program
{
    public record Edge(int U, int V, int W);

    /// <summary>Kruskal's minimum spanning tree: take the cheapest edges that don't form a cycle.</summary>
    static List<Edge> Kruskal(int n, IEnumerable<Edge> edges)
    {
        var uf = new DisjointSet(n);
        return edges.OrderBy(e => e.W).Where(e => uf.Union(e.U, e.V)).ToList();   // union fails = cycle
    }

    public static void Main()
    {
        var uf = new DisjointSet(10);
        int[][] pairs = { new[] { 0, 1 }, new[] { 2, 3 }, new[] { 1, 3 }, new[] { 5, 6 }, new[] { 7, 8 }, new[] { 8, 9 }, new[] { 6, 9 } };
        foreach (var p in pairs) uf.Union(p[0], p[1]);
        Console.WriteLine($"sets: {uf.SetCount}");
        Console.WriteLine($"0 ~ 2? {uf.Connected(0, 2)}, 0 ~ 5? {uf.Connected(0, 5)}, 5 ~ 7? {uf.Connected(5, 7)}");
        Console.WriteLine($"Union(3, 0) again? {uf.Union(3, 0)} (already connected)");

        var edges = new[] { new Edge(0, 1, 4), new Edge(0, 2, 3), new Edge(1, 2, 1), new Edge(1, 3, 2),
                            new Edge(2, 3, 4), new Edge(3, 4, 2), new Edge(4, 5, 6), new Edge(3, 5, 7) };
        var mst = Kruskal(6, edges);
        Console.WriteLine($"Kruskal MST: {string.Join(", ", mst)}, total weight {mst.Sum(e => e.W)}");
    }
}
