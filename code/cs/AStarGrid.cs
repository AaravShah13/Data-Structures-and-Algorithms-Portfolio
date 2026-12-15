using System;
using System.Collections.Generic;

namespace Lessons.AStarGrid;

/// <summary>Pathfinding on a grid: Dijkstra vs A*. '#' = wall, '~' = mud (costs 5), '.' = open (costs 1).</summary>
public static class GridSearch
{
    private static readonly (int dr, int dc)[] Dirs = { (1, 0), (-1, 0), (0, 1), (0, -1) };

    public record Result(List<(int r, int c)> Path, int Cost, int Expanded);

    private static int Cost(char c) => c == '~' ? 5 : 1;

    // Manhattan distance: never overestimates on a 4-direction grid, so A* stays optimal
    private static int Heuristic((int r, int c) a, (int r, int c) b) => Math.Abs(a.r - b.r) + Math.Abs(a.c - b.c);

    /// <summary>useHeuristic=false gives Dijkstra; true gives A* (priority = cost so far + estimate).</summary>
    public static Result Search(string[] grid, (int r, int c) start, (int r, int c) goal, bool useHeuristic)
    {
        int rows = grid.Length, cols = grid[0].Length;
        var best = new Dictionary<(int, int), int> { [start] = 0 };
        var from = new Dictionary<(int, int), (int, int)>();
        var closed = new HashSet<(int, int)>();
        var open = new PriorityQueue<(int r, int c), int>();
        open.Enqueue(start, 0);
        int expanded = 0;

        while (open.Count > 0)
        {
            var cur = open.Dequeue();
            if (!closed.Add(cur)) continue;
            expanded++;
            if (cur == goal) break;

            foreach (var (dr, dc) in Dirs)
            {
                var next = (r: cur.r + dr, c: cur.c + dc);
                if (next.r < 0 || next.c < 0 || next.r >= rows || next.c >= cols || grid[next.r][next.c] == '#') continue;
                int g = best[cur] + Cost(grid[next.r][next.c]);
                if (!best.TryGetValue(next, out int old) || g < old)
                {
                    best[next] = g;
                    from[next] = cur;
                    open.Enqueue(next, g + (useHeuristic ? Heuristic(next, goal) : 0));
                }
            }
        }

        var path = new List<(int r, int c)>();
        if (!best.ContainsKey(goal)) return new Result(path, -1, expanded);
        for (var p = goal; ; p = from[p]) { path.Add(p); if (p == start) break; }
        path.Reverse();
        return new Result(path, best[goal], expanded);
    }

    public static void Draw(string[] grid, List<(int r, int c)> path)
    {
        var g = Array.ConvertAll(grid, row => row.ToCharArray());
        foreach (var (r, c) in path) g[r][c] = '*';
        foreach (var row in g) Console.WriteLine("  " + new string(row));
    }
}

public static class Program
{
    public static void Main()
    {
        string[] grid =
        {
            "..........",
            "..####....",
            ".....#.~~.",
            ".###.#.~~.",
            ".....#....",
            "...#......",
        };
        var dijkstra = GridSearch.Search(grid, (0, 0), (5, 9), useHeuristic: false);
        var astar = GridSearch.Search(grid, (0, 0), (5, 9), useHeuristic: true);
        Console.WriteLine($"Dijkstra: cost {dijkstra.Cost}, expanded {dijkstra.Expanded} cells");
        Console.WriteLine($"A*:       cost {astar.Cost}, expanded {astar.Expanded} cells");
        GridSearch.Draw(grid, astar.Path);
    }
}
