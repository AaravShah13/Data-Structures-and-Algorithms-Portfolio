using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.GraphBasics;

/// <summary>Adjacency matrix: matrix[u, v] is true when there is an edge u-v. O(V^2) memory, O(1) edge check.</summary>
public class MatrixGraph
{
    private readonly bool[,] _matrix;
    public MatrixGraph(int vertices) => _matrix = new bool[vertices, vertices];

    public void AddEdge(int u, int v) { _matrix[u, v] = true; _matrix[v, u] = true; }   // undirected: both ways
    public bool HasEdge(int u, int v) => _matrix[u, v];

    public List<int> Neighbors(int u)                           // O(V): must scan the whole row
    {
        var output = new List<int>();
        for (int v = 0; v < _matrix.GetLength(0); v++) if (_matrix[u, v]) output.Add(v);
        return output;
    }
}

/// <summary>Adjacency list: each vertex keeps a list of its neighbors. O(V + E) memory.</summary>
public class ListGraph<T> where T : notnull
{
    private readonly Dictionary<T, List<T>> _adj = new();
    private readonly bool _directed;
    public ListGraph(bool directed) => _directed = directed;

    public void AddVertex(T v) { if (!_adj.ContainsKey(v)) _adj[v] = new List<T>(); }

    public void AddEdge(T u, T v)
    {
        AddVertex(u); AddVertex(v);
        _adj[u].Add(v);
        if (!_directed) _adj[v].Add(u);
    }

    public IReadOnlyList<T> Neighbors(T v) => _adj.TryGetValue(v, out var list) ? list : new List<T>();
    public int Degree(T v) => Neighbors(v).Count;               // out-degree if directed
    public int VertexCount => _adj.Count;
    public int EdgeCount => _directed ? _adj.Values.Sum(l => l.Count) : _adj.Values.Sum(l => l.Count) / 2;
    public int InDegree(T v) => _adj.Values.Sum(l => l.Count(w => w.Equals(v)));

    public override string ToString() =>
        string.Concat(_adj.Select(kv => $"  {kv.Key} -> [{string.Join(", ", kv.Value)}]\n"));
}

public static class Program
{
    public static void Main()
    {
        var m = new MatrixGraph(5);
        m.AddEdge(0, 1); m.AddEdge(0, 4); m.AddEdge(1, 2); m.AddEdge(1, 3); m.AddEdge(3, 4);
        Console.WriteLine($"Matrix graph: edge 1-3? {m.HasEdge(1, 3)}, edge 2-4? {m.HasEdge(2, 4)}");
        Console.WriteLine($"neighbors of 1: {string.Join(", ", m.Neighbors(1))}");

        var friends = new ListGraph<string>(directed: false);
        friends.AddEdge("Ana", "Ben"); friends.AddEdge("Ana", "Cy"); friends.AddEdge("Ben", "Dee"); friends.AddEdge("Cy", "Dee");
        friends.AddVertex("Eli");                               // an isolated vertex
        Console.Write($"Undirected (friends):\n{friends}");
        Console.WriteLine($"V = {friends.VertexCount}, E = {friends.EdgeCount}, degree(Ana) = {friends.Degree("Ana")}");

        var courses = new ListGraph<string>(directed: true);
        courses.AddEdge("Intro", "DataStructures"); courses.AddEdge("Intro", "Web"); courses.AddEdge("DataStructures", "Algorithms");
        Console.Write($"Directed (prerequisites):\n{courses}");
        Console.WriteLine($"out-degree(Intro) = {courses.Degree("Intro")}, in-degree(Algorithms) = {courses.InDegree("Algorithms")}");
    }
}
