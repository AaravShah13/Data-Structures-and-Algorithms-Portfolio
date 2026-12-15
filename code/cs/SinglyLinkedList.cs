using System;
using System.Collections.Generic;
using System.Text;

namespace Lessons.SinglyLinkedList;

/// <summary>A singly linked list with head and tail references.</summary>
public class SinglyLinkedList<T>
{
    private class Node
    {
        public T Value;
        public Node? Next;
        public Node(T value) => Value = value;
    }

    private Node? _head, _tail;
    public int Count { get; private set; }

    public void AddFirst(T value)                      // O(1)
    {
        var node = new Node(value) { Next = _head };
        _head = node;
        _tail ??= node;
        Count++;
    }

    public void AddLast(T value)                       // O(1) thanks to the tail reference
    {
        var node = new Node(value);
        if (_tail == null) _head = _tail = node;
        else { _tail.Next = node; _tail = node; }
        Count++;
    }

    public void Insert(int index, T value)             // O(n): walk to the node before index
    {
        if (index < 0 || index > Count) throw new ArgumentOutOfRangeException(nameof(index));
        if (index == 0) { AddFirst(value); return; }
        if (index == Count) { AddLast(value); return; }
        Node prev = NodeAt(index - 1);
        var node = new Node(value) { Next = prev.Next };   // 1. new node points at the next one
        prev.Next = node;                                  // 2. previous node points at new node
        Count++;
    }

    public T RemoveFirst()
    {
        if (_head == null) throw new InvalidOperationException("empty list");
        T value = _head.Value;
        _head = _head.Next;
        if (_head == null) _tail = null;
        Count--;
        return value;
    }

    public bool Remove(T value)                        // O(n)
    {
        Node? prev = null, cur = _head;
        while (cur != null && !EqualityComparer<T>.Default.Equals(cur.Value, value)) { prev = cur; cur = cur.Next; }
        if (cur == null) return false;
        if (prev == null) _head = cur.Next; else prev.Next = cur.Next;   // unlink
        if (cur == _tail) _tail = prev;
        Count--;
        return true;
    }

    public T this[int index] => NodeAt(index).Value;

    public void Reverse()                              // classic interview question
    {
        Node? prev = null, cur = _head;
        _tail = _head;
        while (cur != null)
        {
            Node? next = cur.Next;
            cur.Next = prev;
            prev = cur;
            cur = next;
        }
        _head = prev;
    }

    private Node NodeAt(int index)
    {
        if (index < 0 || index >= Count) throw new ArgumentOutOfRangeException(nameof(index));
        Node n = _head!;
        for (int i = 0; i < index; i++) n = n.Next!;
        return n;
    }

    public override string ToString()
    {
        var sb = new StringBuilder();
        for (Node? n = _head; n != null; n = n.Next) sb.Append(n.Value).Append(" -> ");
        return sb.Append("null").ToString();
    }
}

public static class Program
{
    public static void Main()
    {
        var list = new SinglyLinkedList<int>();
        list.AddLast(8); list.AddLast(3); list.AddLast(15);
        list.AddFirst(1);
        Console.WriteLine(list);
        list.Insert(2, 99);
        Console.WriteLine($"insert 99 at 2: {list}");
        list.Remove(3);
        Console.WriteLine($"remove 3:       {list}");
        Console.WriteLine($"list[1] = {list[1]}");
        list.Reverse();
        Console.WriteLine($"reversed:       {list}");
    }
}
