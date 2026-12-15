using System;

namespace Lessons.RedBlackTree;

/// <summary>A red-black tree (insert + search). Rules: root is black, no red node has a red child,
/// and every path from a node down to a null has the same number of black nodes.</summary>
public class RedBlackTree<T> where T : IComparable<T>
{
    private class Node
    {
        public T Value;
        public Node? Left, Right, Parent;
        public bool Red = true;                       // new nodes start red
        public Node(T value, Node? parent) { Value = value; Parent = parent; }
    }

    private Node? _root;
    public int Rotations { get; private set; }

    private static bool IsRed(Node? n) => n != null && n.Red;

    public bool Contains(T value)
    {
        Node? n = _root;
        while (n != null)
        {
            int c = value.CompareTo(n.Value);
            if (c == 0) return true;
            n = c < 0 ? n.Left : n.Right;
        }
        return false;
    }

    public void Insert(T value)
    {
        Node? parent = null, cur = _root;
        while (cur != null)                           // ordinary BST insert first
        {
            parent = cur;
            int c = value.CompareTo(cur.Value);
            if (c == 0) return;
            cur = c < 0 ? cur.Left : cur.Right;
        }
        var n = new Node(value, parent);
        if (parent == null) _root = n;
        else if (value.CompareTo(parent.Value) < 0) parent.Left = n;
        else parent.Right = n;
        FixAfterInsert(n);
    }

    private void FixAfterInsert(Node n)
    {
        while (IsRed(n.Parent))                       // red parent + red child breaks the rules
        {
            Node p = n.Parent!, g = p.Parent!;
            bool parentIsLeft = p == g.Left;
            Node? uncle = parentIsLeft ? g.Right : g.Left;

            if (IsRed(uncle))                         // case 1: red uncle -> recolor, move the problem up
            {
                p.Red = false; uncle!.Red = false; g.Red = true;
                n = g;
            }
            else
            {
                if (parentIsLeft && n == p.Right) { RotateLeft(p); n = p; p = n.Parent!; }        // case 2: zig-zag
                else if (!parentIsLeft && n == p.Left) { RotateRight(p); n = p; p = n.Parent!; }
                p.Red = false; g.Red = true;          // case 3: straight line -> rotate grandparent
                if (parentIsLeft) RotateRight(g); else RotateLeft(g);
            }
        }
        _root!.Red = false;
    }

    private void RotateLeft(Node x)
    {
        Rotations++;
        Node y = x.Right!;
        x.Right = y.Left;
        if (y.Left != null) y.Left.Parent = x;
        ReplaceInParent(x, y);
        y.Left = x;
        x.Parent = y;
    }

    private void RotateRight(Node x)
    {
        Rotations++;
        Node y = x.Left!;
        x.Left = y.Right;
        if (y.Right != null) y.Right.Parent = x;
        ReplaceInParent(x, y);
        y.Right = x;
        x.Parent = y;
    }

    private void ReplaceInParent(Node old, Node replacement)
    {
        replacement.Parent = old.Parent;
        if (old.Parent == null) _root = replacement;
        else if (old == old.Parent.Left) old.Parent.Left = replacement;
        else old.Parent.Right = replacement;
    }

    /// <summary>Check every rule; returns the black height, or throws if a rule is broken.</summary>
    public int Verify() => IsRed(_root) ? throw new InvalidOperationException("red root") : Verify(_root);
    private static int Verify(Node? n)
    {
        if (n == null) return 1;
        if (IsRed(n) && (IsRed(n.Left) || IsRed(n.Right))) throw new InvalidOperationException($"red-red at {n.Value}");
        int l = Verify(n.Left), r = Verify(n.Right);
        if (l != r) throw new InvalidOperationException($"black heights differ at {n.Value}");
        return l + (IsRed(n) ? 0 : 1);
    }

    public int Height => HeightOf(_root);
    private static int HeightOf(Node? n) => n == null ? 0 : 1 + Math.Max(HeightOf(n.Left), HeightOf(n.Right));

    public void Print() => Print(_root, "");
    private static void Print(Node? n, string indent)
    {
        if (n == null) return;
        Print(n.Right, indent + "     ");
        Console.WriteLine($"{indent}{n.Value}{(IsRed(n) ? "(R)" : "(B)")}");
        Print(n.Left, indent + "     ");
    }
}

public static class Program
{
    public static void Main()
    {
        var t = new RedBlackTree<int>();
        foreach (int x in new[] { 10, 20, 30, 15, 25, 5, 1, 8 }) t.Insert(x);
        t.Print();
        Console.WriteLine($"black height {t.Verify()}, rotations {t.Rotations}");

        var big = new RedBlackTree<int>();
        for (int i = 0; i < 100_000; i++) big.Insert(i);   // sorted input, the worst case for a plain BST
        Console.WriteLine($"100,000 sorted inserts: height {big.Height} (limit 2*log2(n+1) = 34), valid: black height {big.Verify()}");
        Console.WriteLine($"contains 77777? {big.Contains(77_777)}");
    }
}
