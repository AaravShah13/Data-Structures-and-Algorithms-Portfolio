using System;
using System.Text;

namespace Lessons.SkipList;

/// <summary>A skip list: a sorted linked list with random "express lanes" for O(log n) average search.</summary>
public class SkipList
{
    private const int MaxLevel = 16;

    private class Node
    {
        public readonly int Value;
        public readonly Node?[] Next;               // Next[i] = the next node on level i
        public Node(int value, int levels) { Value = value; Next = new Node?[levels]; }
    }

    private readonly Node _head = new(int.MinValue, MaxLevel);
    private readonly Random _random = new(42);
    public int Levels { get; private set; } = 1;
    public int Count { get; private set; }

    // Flip coins: each extra level has a 50% chance
    private int RandomLevel()
    {
        int lvl = 1;
        while (lvl < MaxLevel && _random.Next(2) == 0) lvl++;
        return lvl;
    }

    // Walk from the top-left: right while the next value is smaller, otherwise down.
    private Node FindPredecessors(int value, Node[] update)
    {
        Node n = _head;
        for (int i = Levels - 1; i >= 0; i--)
        {
            while (n.Next[i] != null && n.Next[i]!.Value < value) n = n.Next[i]!;
            update[i] = n;
        }
        return n;
    }

    public bool Contains(int value)
    {
        Node? n = FindPredecessors(value, new Node[MaxLevel]).Next[0];
        return n != null && n.Value == value;
    }

    public bool Insert(int value)
    {
        var update = new Node[MaxLevel];
        Node n = FindPredecessors(value, update);
        if (n.Next[0] != null && n.Next[0]!.Value == value) return false;   // no duplicates

        int lvl = RandomLevel();
        if (lvl > Levels)
        {
            for (int i = Levels; i < lvl; i++) update[i] = _head;
            Levels = lvl;
        }
        var node = new Node(value, lvl);
        for (int i = 0; i < lvl; i++)               // splice into each of its levels
        {
            node.Next[i] = update[i].Next[i];
            update[i].Next[i] = node;
        }
        Count++;
        return true;
    }

    public bool Remove(int value)
    {
        var update = new Node[MaxLevel];
        Node? target = FindPredecessors(value, update).Next[0];
        if (target == null || target.Value != value) return false;
        for (int i = 0; i < target.Next.Length; i++) update[i].Next[i] = target.Next[i];
        while (Levels > 1 && _head.Next[Levels - 1] == null) Levels--;
        Count--;
        return true;
    }

    public void Print()
    {
        for (int i = Levels - 1; i >= 0; i--)
        {
            var sb = new StringBuilder($"L{i + 1}: H");
            for (Node? n = _head.Next[i]; n != null; n = n.Next[i]) sb.Append(" -> ").Append(n.Value);
            Console.WriteLine(sb);
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var s = new SkipList();
        foreach (int x in new[] { 3, 7, 12, 19, 25, 31, 40, 46 }) s.Insert(x);
        s.Print();
        Console.WriteLine($"contains 19? {s.Contains(19)}, contains 20? {s.Contains(20)}");
        s.Remove(19);
        Console.WriteLine("after removing 19:");
        s.Print();

        var big = new SkipList();
        for (int i = 0; i < 100_000; i++) big.Insert(i * 3);
        Console.WriteLine($"100,000 items: Contains(150000)? {big.Contains(150_000)}, levels used: {big.Levels}");
    }
}
