using System;
using System.Collections.Generic;

namespace Lessons.BTree;

/// <summary>A B-tree of minimum degree t: every node holds t-1 to 2t-1 sorted keys; all leaves are at the same depth.</summary>
public class BTree
{
    private class Node
    {
        public readonly List<int> Keys = new();
        public readonly List<Node> Children = new();
        public bool IsLeaf => Children.Count == 0;
    }

    private readonly int _t;
    private Node _root = new();

    public BTree(int minDegree) => _t = minDegree;
    private int MaxKeys => 2 * _t - 1;

    public bool Contains(int key)
    {
        Node n = _root;
        while (true)
        {
            int i = 0;
            while (i < n.Keys.Count && key > n.Keys[i]) i++;   // find the first key >= target
            if (i < n.Keys.Count && n.Keys[i] == key) return true;
            if (n.IsLeaf) return false;
            n = n.Children[i];                                 // go down between the keys
        }
    }

    /// <summary>Insert top-down: split any full node on the way down, so there's always room.</summary>
    public void Insert(int key)
    {
        if (_root.Keys.Count == MaxKeys)            // full root: the tree grows taller (only way it grows)
        {
            var newRoot = new Node();
            newRoot.Children.Add(_root);
            SplitChild(newRoot, 0);
            _root = newRoot;
        }
        Node n = _root;
        while (!n.IsLeaf)
        {
            int i = 0;
            while (i < n.Keys.Count && key > n.Keys[i]) i++;
            if (n.Children[i].Keys.Count == MaxKeys)
            {
                SplitChild(n, i);
                if (key > n.Keys[i]) i++;           // the median moved up; pick the correct side
            }
            n = n.Children[i];
        }
        int j = 0;
        while (j < n.Keys.Count && key > n.Keys[j]) j++;
        n.Keys.Insert(j, key);
    }

    // Split parent's full child i: the median moves up into the parent, the halves become two nodes
    private void SplitChild(Node parent, int i)
    {
        Node full = parent.Children[i];
        var right = new Node();
        int median = full.Keys[_t - 1];

        right.Keys.AddRange(full.Keys.GetRange(_t, full.Keys.Count - _t));
        full.Keys.RemoveRange(_t - 1, full.Keys.Count - (_t - 1));
        if (!full.IsLeaf)
        {
            right.Children.AddRange(full.Children.GetRange(_t, full.Children.Count - _t));
            full.Children.RemoveRange(_t, full.Children.Count - _t);
        }
        parent.Keys.Insert(i, median);
        parent.Children.Insert(i + 1, right);
    }

    public int Height { get { int h = 1; for (var n = _root; !n.IsLeaf; n = n.Children[0]) h++; return h; } }

    public void Print() => Print(_root, 0);
    private static void Print(Node n, int depth)
    {
        Console.WriteLine(new string(' ', depth * 2) + "[" + string.Join(", ", n.Keys) + "]");
        foreach (var c in n.Children) Print(c, depth + 1);
    }
}

public static class Program
{
    public static void Main()
    {
        var tree = new BTree(2);                     // t=2: a "2-3-4 tree", 1 to 3 keys per node
        foreach (int k in new[] { 10, 20, 5, 6, 12, 30, 7, 17, 3, 4, 25, 40 }) tree.Insert(k);
        tree.Print();
        Console.WriteLine($"height {tree.Height}, contains 17? {tree.Contains(17)}, contains 18? {tree.Contains(18)}");

        var big = new BTree(50);                     // database-style: up to 99 keys per node
        for (int k = 0; k < 1_000_000; k++) big.Insert(k);
        Console.WriteLine($"1,000,000 keys with t=50: height {big.Height}");
    }
}
