using System;
using System.Collections.Generic;

namespace Lessons.AVLTree;

/// <summary>An AVL tree: a BST that rotates to keep every node's balance factor in {-1, 0, +1}.</summary>
public class AVLTree<T> where T : IComparable<T>
{
    private class Node
    {
        public T Value;
        public Node? Left, Right;
        public int Height = 1;
        public Node(T value) => Value = value;
    }

    private Node? _root;

    private static int H(Node? n) => n?.Height ?? 0;
    private static int Balance(Node? n) => n == null ? 0 : H(n.Left) - H(n.Right);
    private static void Update(Node n) => n.Height = 1 + Math.Max(H(n.Left), H(n.Right));

    private static Node RotateRight(Node y)
    {
        Node x = y.Left!;
        y.Left = x.Right;
        x.Right = y;
        Update(y); Update(x);
        return x;
    }

    private static Node RotateLeft(Node x)
    {
        Node y = x.Right!;
        x.Right = y.Left;
        y.Left = x;
        Update(x); Update(y);
        return y;
    }

    // Fix a node whose balance is off by 2, choosing among the four cases
    private static Node Rebalance(Node n)
    {
        Update(n);
        int b = Balance(n);
        if (b > 1)                                          // left-heavy
        {
            if (Balance(n.Left) < 0) n.Left = RotateLeft(n.Left!);     // LR case
            return RotateRight(n);                                     // LL case
        }
        if (b < -1)                                         // right-heavy
        {
            if (Balance(n.Right) > 0) n.Right = RotateRight(n.Right!); // RL case
            return RotateLeft(n);                                      // RR case
        }
        return n;
    }

    public void Insert(T value) => _root = Insert(_root, value);

    private static Node Insert(Node? n, T value)
    {
        if (n == null) return new Node(value);
        int c = value.CompareTo(n.Value);
        if (c < 0) n.Left = Insert(n.Left, value);
        else if (c > 0) n.Right = Insert(n.Right, value);
        else return n;                                      // no duplicates
        return Rebalance(n);                                // fix balance on the way back up
    }

    public void Delete(T value) => _root = Delete(_root, value);

    private static Node? Delete(Node? n, T value)
    {
        if (n == null) return null;
        int c = value.CompareTo(n.Value);
        if (c < 0) n.Left = Delete(n.Left, value);
        else if (c > 0) n.Right = Delete(n.Right, value);
        else
        {
            if (n.Left == null) return n.Right;
            if (n.Right == null) return n.Left;
            Node s = n.Right;
            while (s.Left != null) s = s.Left;              // in-order successor
            n.Value = s.Value;
            n.Right = Delete(n.Right, s.Value);
        }
        return Rebalance(n);
    }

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

    public int Height => H(_root);

    public IEnumerable<T> InOrder() => Walk(_root);
    private static IEnumerable<T> Walk(Node? n)
    {
        if (n == null) yield break;
        foreach (var v in Walk(n.Left)) yield return v;
        yield return n.Value;
        foreach (var v in Walk(n.Right)) yield return v;
    }

    public void Print() => Print(_root, "");
    private static void Print(Node? n, string indent)
    {
        if (n == null) return;
        Print(n.Right, indent + "    ");
        Console.WriteLine($"{indent}{n.Value} (bf {Balance(n)})");
        Print(n.Left, indent + "    ");
    }
}

public static class Program
{
    public static void Main()
    {
        var avl = new AVLTree<int>();
        for (int i = 1; i <= 15; i++) avl.Insert(i);        // sorted input: a plain BST would have height 15
        Console.WriteLine($"inserted 1..15, height = {avl.Height} (plain BST would be 15)");
        avl.Print();
        avl.Delete(8); avl.Delete(1); avl.Delete(2);
        Console.WriteLine($"after deletes: {string.Join(", ", avl.InOrder())}, height = {avl.Height}");
        Console.WriteLine($"contains 9? {avl.Contains(9)}");
    }
}
