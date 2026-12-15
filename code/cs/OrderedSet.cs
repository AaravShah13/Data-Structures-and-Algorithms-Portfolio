using System;
using System.Collections;
using System.Collections.Generic;

namespace Lessons.OrderedSet;

/// <summary>A sorted set backed by an AVL tree, with floor, ceiling, range queries and rank.</summary>
public class OrderedSet<T> : IEnumerable<T> where T : IComparable<T>
{
    private class Node
    {
        public T Value;
        public Node? Left, Right;
        public int Height = 1, Size = 1;            // Size = nodes in this subtree (for rank)
        public Node(T value) => Value = value;
    }

    private Node? _root;

    private static int H(Node? n) => n?.Height ?? 0;
    private static int Sz(Node? n) => n?.Size ?? 0;
    private static void Update(Node n) { n.Height = 1 + Math.Max(H(n.Left), H(n.Right)); n.Size = 1 + Sz(n.Left) + Sz(n.Right); }

    private static Node RotateRight(Node y) { var x = y.Left!; y.Left = x.Right; x.Right = y; Update(y); Update(x); return x; }
    private static Node RotateLeft(Node x) { var y = x.Right!; x.Right = y.Left; y.Left = x; Update(x); Update(y); return y; }

    private static Node Balance(Node n)
    {
        Update(n);
        int b = H(n.Left) - H(n.Right);
        if (b > 1) { if (H(n.Left!.Left) < H(n.Left.Right)) n.Left = RotateLeft(n.Left); return RotateRight(n); }
        if (b < -1) { if (H(n.Right!.Right) < H(n.Right.Left)) n.Right = RotateRight(n.Right); return RotateLeft(n); }
        return n;
    }

    public int Count => Sz(_root);

    public bool Add(T v) { int before = Count; _root = Add(_root, v); return Count > before; }
    private static Node Add(Node? n, T v)
    {
        if (n == null) return new Node(v);
        int c = v.CompareTo(n.Value);
        if (c < 0) n.Left = Add(n.Left, v); else if (c > 0) n.Right = Add(n.Right, v); else return n;
        return Balance(n);
    }

    public bool Remove(T v) { int before = Count; _root = Remove(_root, v); return Count < before; }
    private static Node? Remove(Node? n, T v)
    {
        if (n == null) return null;
        int c = v.CompareTo(n.Value);
        if (c < 0) n.Left = Remove(n.Left, v);
        else if (c > 0) n.Right = Remove(n.Right, v);
        else
        {
            if (n.Left == null) return n.Right;
            if (n.Right == null) return n.Left;
            var s = n.Right;
            while (s.Left != null) s = s.Left;
            n.Value = s.Value;
            n.Right = Remove(n.Right, s.Value);
        }
        return Balance(n);
    }

    public bool Contains(T v)
    {
        for (var n = _root; n != null;)
        {
            int c = v.CompareTo(n.Value);
            if (c == 0) return true;
            n = c < 0 ? n.Left : n.Right;
        }
        return false;
    }

    /// <summary>Largest value &lt;= v.</summary>
    public bool TryFloor(T v, out T result)
    {
        bool found = false; result = default!;
        for (var n = _root; n != null;)
        {
            int c = v.CompareTo(n.Value);
            if (c == 0) { result = n.Value; return true; }
            if (c > 0) { result = n.Value; found = true; n = n.Right; } else n = n.Left;   // candidate; try bigger
        }
        return found;
    }

    /// <summary>Smallest value &gt;= v.</summary>
    public bool TryCeiling(T v, out T result)
    {
        bool found = false; result = default!;
        for (var n = _root; n != null;)
        {
            int c = v.CompareTo(n.Value);
            if (c == 0) { result = n.Value; return true; }
            if (c < 0) { result = n.Value; found = true; n = n.Left; } else n = n.Right;
        }
        return found;
    }

    /// <summary>How many values are strictly less than v. O(log n) thanks to subtree sizes.</summary>
    public int Rank(T v)
    {
        int r = 0;
        for (var n = _root; n != null;)
        {
            if (v.CompareTo(n.Value) <= 0) n = n.Left;
            else { r += Sz(n.Left) + 1; n = n.Right; }
        }
        return r;
    }

    /// <summary>All values in [lo, hi], skipping subtrees that can't contain any.</summary>
    public List<T> Range(T lo, T hi) { var output = new List<T>(); Range(_root, lo, hi, output); return output; }
    private static void Range(Node? n, T lo, T hi, List<T> output)
    {
        if (n == null) return;
        if (lo.CompareTo(n.Value) < 0) Range(n.Left, lo, hi, output);
        if (lo.CompareTo(n.Value) <= 0 && hi.CompareTo(n.Value) >= 0) output.Add(n.Value);
        if (hi.CompareTo(n.Value) > 0) Range(n.Right, lo, hi, output);
    }

    public IEnumerator<T> GetEnumerator()                     // in-order with an explicit stack
    {
        var stack = new Stack<Node>();
        for (var n = _root; n != null; n = n.Left) stack.Push(n);
        while (stack.Count > 0)
        {
            var n = stack.Pop();
            yield return n.Value;
            for (var m = n.Right; m != null; m = m.Left) stack.Push(m);
        }
    }
    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();

    public override string ToString() => "{" + string.Join(", ", this) + "}";
}

public static class Program
{
    public static void Main()
    {
        var set = new OrderedSet<int>();
        foreach (int x in new[] { 50, 20, 80, 10, 30, 70, 90, 30, 60 }) set.Add(x);   // the second 30 is ignored
        Console.WriteLine($"{set}  size {set.Count}");
        set.TryFloor(55, out int f); set.TryCeiling(55, out int c);
        Console.WriteLine($"floor(55) = {f}, ceiling(55) = {c}, ceiling(95) exists? {set.TryCeiling(95, out _)}");
        Console.WriteLine($"range [25, 70] = {string.Join(", ", set.Range(25, 70))}");
        Console.WriteLine($"rank(60) = {set.Rank(60)} values are smaller");
        set.Remove(50);
        Console.WriteLine($"after Remove(50): {set}");

        var builtIn = new SortedSet<int> { 50, 20, 80, 10, 30 };   // .NET's red-black-tree set
        Console.WriteLine($"SortedSet GetViewBetween(15, 60) = {string.Join(", ", builtIn.GetViewBetween(15, 60))}");
    }
}
