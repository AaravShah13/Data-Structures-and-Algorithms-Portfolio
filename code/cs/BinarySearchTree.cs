using System;
using System.Collections.Generic;

namespace Lessons.BinarySearchTree;

/// <summary>A binary search tree: left subtree smaller, right subtree bigger. No duplicates.</summary>
public class BinarySearchTree<T> where T : IComparable<T>
{
    private class Node
    {
        public T Value;
        public Node? Left, Right;
        public Node(T value) => Value = value;
    }

    private Node? _root;
    public int Count { get; private set; }

    public bool Contains(T value)                        // iterative search: O(h)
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

    public void Insert(T value) => _root = Insert(_root, value);

    // Recursive insert returns the (possibly new) root of this subtree
    private Node Insert(Node? n, T value)
    {
        if (n == null) { Count++; return new Node(value); }
        int c = value.CompareTo(n.Value);
        if (c < 0) n.Left = Insert(n.Left, value);
        else if (c > 0) n.Right = Insert(n.Right, value);
        return n;                                        // c == 0: already present, ignore
    }

    public void Delete(T value) => _root = Delete(_root, value);

    private Node? Delete(Node? n, T value)
    {
        if (n == null) return null;                      // not found
        int c = value.CompareTo(n.Value);
        if (c < 0) n.Left = Delete(n.Left, value);
        else if (c > 0) n.Right = Delete(n.Right, value);
        else
        {
            if (n.Left == null) { Count--; return n.Right; }    // 0 or 1 child: splice out
            if (n.Right == null) { Count--; return n.Left; }
            Node successor = n.Right;                           // 2 children: in-order successor
            while (successor.Left != null) successor = successor.Left;
            n.Value = successor.Value;
            n.Right = Delete(n.Right, successor.Value);
        }
        return n;
    }

    public T Min() { Node n = _root!; while (n.Left != null) n = n.Left; return n.Value; }
    public T Max() { Node n = _root!; while (n.Right != null) n = n.Right; return n.Value; }

    public int Height => HeightOf(_root);
    private static int HeightOf(Node? n) => n == null ? -1 : 1 + Math.Max(HeightOf(n.Left), HeightOf(n.Right));

    public IEnumerable<T> InOrder() => InOrder(_root);
    private static IEnumerable<T> InOrder(Node? n)
    {
        if (n == null) yield break;
        foreach (var v in InOrder(n.Left)) yield return v;
        yield return n.Value;
        foreach (var v in InOrder(n.Right)) yield return v;
    }
}

public static class Program
{
    public static void Main()
    {
        var bst = new BinarySearchTree<int>();
        foreach (int x in new[] { 50, 30, 70, 20, 40, 60, 80 }) bst.Insert(x);
        Console.WriteLine($"in-order: {string.Join(", ", bst.InOrder())}, height {bst.Height}");
        Console.WriteLine($"contains 60? {bst.Contains(60)}, contains 65? {bst.Contains(65)}");
        Console.WriteLine($"min = {bst.Min()}, max = {bst.Max()}");
        bst.Delete(30);   // two children
        bst.Delete(80);   // leaf
        Console.WriteLine($"after deleting 30 and 80: {string.Join(", ", bst.InOrder())}");

        var line = new BinarySearchTree<int>();
        for (int i = 1; i <= 10; i++) line.Insert(i);   // sorted input: worst case
        Console.WriteLine($"inserting 1..10 in order gives height {line.Height} (a straight line!)");
    }
}
