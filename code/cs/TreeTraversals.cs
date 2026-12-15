using System;
using System.Collections.Generic;

namespace Lessons.TreeTraversals;

public class Node
{
    public int Value;
    public Node? Left, Right;
    public Node(int value, Node? left = null, Node? right = null) { Value = value; Left = left; Right = right; }
}

/// <summary>The four ways to visit every node of a binary tree, plus height and size.</summary>
public static class Program
{
    // C# iterators with yield return make recursive traversals read nicely
    static IEnumerable<int> PreOrder(Node? n)            // node, left, right
    {
        if (n == null) yield break;
        yield return n.Value;
        foreach (var v in PreOrder(n.Left)) yield return v;
        foreach (var v in PreOrder(n.Right)) yield return v;
    }

    static void InOrder(Node? n, List<int> output)       // left, node, right
    {
        if (n == null) return;
        InOrder(n.Left, output);
        output.Add(n.Value);
        InOrder(n.Right, output);
    }

    static void PostOrder(Node? n, List<int> output)     // left, right, node
    {
        if (n == null) return;
        PostOrder(n.Left, output);
        PostOrder(n.Right, output);
        output.Add(n.Value);
    }

    static List<int> LevelOrder(Node? root)              // breadth-first, uses a queue
    {
        var output = new List<int>();
        if (root == null) return output;
        var queue = new Queue<Node>();
        queue.Enqueue(root);
        while (queue.Count > 0)
        {
            Node n = queue.Dequeue();
            output.Add(n.Value);
            if (n.Left != null) queue.Enqueue(n.Left);
            if (n.Right != null) queue.Enqueue(n.Right);
        }
        return output;
    }

    static int Height(Node? n) => n == null ? -1 : 1 + Math.Max(Height(n.Left), Height(n.Right));
    static int Size(Node? n) => n == null ? 0 : 1 + Size(n.Left) + Size(n.Right);

    public static void Main()
    {
        //          40
        //        /    \
        //      20      60
        //     /  \    /  \
        //   10   30  50   70
        //        /
        //      25
        var root = new Node(40,
            new Node(20, new Node(10), new Node(30, new Node(25))),
            new Node(60, new Node(50), new Node(70)));

        var inOrder = new List<int>(); var postOrder = new List<int>();
        InOrder(root, inOrder); PostOrder(root, postOrder);
        Console.WriteLine("pre-order:   " + string.Join(", ", PreOrder(root)));
        Console.WriteLine("in-order:    " + string.Join(", ", inOrder) + "  <- sorted, because this is a BST");
        Console.WriteLine("post-order:  " + string.Join(", ", postOrder));
        Console.WriteLine("level-order: " + string.Join(", ", LevelOrder(root)));
        Console.WriteLine($"height = {Height(root)}, size = {Size(root)}");
    }
}
