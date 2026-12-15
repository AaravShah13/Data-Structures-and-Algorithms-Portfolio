using System;
using System.Collections.Generic;

namespace Lessons.SortedLinkedList;

/// <summary>A doubly linked list that keeps its items in sorted order.</summary>
public class SortedLinkedList<T> where T : IComparable<T>
{
    private class Node
    {
        public T Value;
        public Node? Prev, Next;
        public Node(T value) => Value = value;
    }

    private Node? _head, _tail;
    public int Count { get; private set; }

    public void Add(T value)                           // O(n): walk to the first bigger item
    {
        var node = new Node(value);
        Node? cur = _head;
        while (cur != null && cur.Value.CompareTo(value) <= 0) cur = cur.Next;   // <= keeps it stable

        if (cur == null)                               // goes at the end
        {
            node.Prev = _tail;
            if (_tail != null) _tail.Next = node; else _head = node;
            _tail = node;
        }
        else                                           // goes right before cur
        {
            node.Next = cur;
            node.Prev = cur.Prev;
            if (cur.Prev != null) cur.Prev.Next = node; else _head = node;
            cur.Prev = node;
        }
        Count++;
    }

    public bool Contains(T value)                      // can stop early once past the value
    {
        for (Node? n = _head; n != null; n = n.Next)
        {
            int c = n.Value.CompareTo(value);
            if (c == 0) return true;
            if (c > 0) return false;
        }
        return false;
    }

    public bool Remove(T value)
    {
        for (Node? n = _head; n != null && n.Value.CompareTo(value) <= 0; n = n.Next)
            if (n.Value.CompareTo(value) == 0) { Unlink(n); return true; }
        return false;
    }

    public T Min => _head != null ? _head.Value : throw new InvalidOperationException("empty");   // O(1)
    public T Max => _tail != null ? _tail.Value : throw new InvalidOperationException("empty");   // O(1)
    public T RemoveMin() { T v = Min; Unlink(_head!); return v; }
    public T RemoveMax() { T v = Max; Unlink(_tail!); return v; }

    private void Unlink(Node n)
    {
        if (n.Prev != null) n.Prev.Next = n.Next; else _head = n.Next;
        if (n.Next != null) n.Next.Prev = n.Prev; else _tail = n.Prev;
        Count--;
    }

    public IEnumerable<T> Items() { for (Node? n = _head; n != null; n = n.Next) yield return n.Value; }
    public override string ToString() => "[" + string.Join(", ", Items()) + "]";
}

public static class Program
{
    public static void Main()
    {
        var list = new SortedLinkedList<int>();
        foreach (int x in new[] { 20, 3, 12, 8, 15, 1 })
        {
            list.Add(x);
            Console.WriteLine($"add {x} -> {list}");
        }
        Console.WriteLine($"min = {list.Min}, max = {list.Max}");
        Console.WriteLine($"contains 9? {list.Contains(9)} (stopped early at 12)");
        Console.WriteLine($"RemoveMin = {list.RemoveMin()}, RemoveMax = {list.RemoveMax()} -> {list}");
    }
}
