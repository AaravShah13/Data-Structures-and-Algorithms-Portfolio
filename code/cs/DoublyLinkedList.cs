using System;
using System.Collections.Generic;
using System.Text;

namespace Lessons.DoublyLinkedList;

/// <summary>
/// A doubly linked list built on a circular sentinel node.
/// The sentinel is a dummy node: sentinel.Next is the first item, sentinel.Prev the last.
/// Because the list is circular, there are no null checks when linking and unlinking.
/// </summary>
public class DoublyLinkedList<T>
{
    private class Node
    {
        public T Value = default!;
        public Node Prev = null!, Next = null!;
    }

    private readonly Node _sentinel = new();
    public int Count { get; private set; }

    public DoublyLinkedList() { _sentinel.Next = _sentinel.Prev = _sentinel; }

    // Insert a new node between two neighbours: 4 pointer changes, O(1)
    private void LinkBetween(T value, Node before, Node after)
    {
        var node = new Node { Value = value, Prev = before, Next = after };
        before.Next = node;
        after.Prev = node;
        Count++;
    }

    private T Unlink(Node node)                         // O(1) given the node
    {
        node.Prev.Next = node.Next;
        node.Next.Prev = node.Prev;
        Count--;
        return node.Value;
    }

    public void AddFirst(T v) => LinkBetween(v, _sentinel, _sentinel.Next);
    public void AddLast(T v) => LinkBetween(v, _sentinel.Prev, _sentinel);
    public T RemoveFirst() { CheckNotEmpty(); return Unlink(_sentinel.Next); }
    public T RemoveLast() { CheckNotEmpty(); return Unlink(_sentinel.Prev); }   // O(1), unlike singly

    public bool Remove(T value)
    {
        for (Node n = _sentinel.Next; n != _sentinel; n = n.Next)
            if (EqualityComparer<T>.Default.Equals(n.Value, value)) { Unlink(n); return true; }
        return false;
    }

    public IEnumerable<T> Forward() { for (Node n = _sentinel.Next; n != _sentinel; n = n.Next) yield return n.Value; }
    public IEnumerable<T> Backward() { for (Node n = _sentinel.Prev; n != _sentinel; n = n.Prev) yield return n.Value; }

    // Circular walk: keep going around, as in a turn-based game. Skips the sentinel.
    public IEnumerable<T> TakeTurns(int turns)
    {
        Node n = _sentinel.Next;
        for (int i = 0; i < turns && Count > 0; i++)
        {
            if (n == _sentinel) n = n.Next;
            yield return n.Value;
            n = n.Next;
        }
    }

    private void CheckNotEmpty() { if (Count == 0) throw new InvalidOperationException("empty list"); }
}

public static class Program
{
    public static void Main()
    {
        var list = new DoublyLinkedList<string>();
        list.AddLast("B"); list.AddLast("C"); list.AddFirst("A"); list.AddLast("D");
        Console.WriteLine("forward:  " + string.Join(" <-> ", list.Forward()));
        Console.WriteLine("backward: " + string.Join(" <-> ", list.Backward()));
        Console.WriteLine($"RemoveLast() = {list.RemoveLast()} (O(1) with prev links)");
        list.Remove("B");
        Console.WriteLine("after removing B: " + string.Join(" <-> ", list.Forward()));
        Console.WriteLine("7 turns around the circle: " + string.Join(", ", list.TakeTurns(7)));
    }
}
