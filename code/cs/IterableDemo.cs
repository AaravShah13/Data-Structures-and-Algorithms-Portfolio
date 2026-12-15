using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.IterableDemo;

/// <summary>A tiny singly linked list. yield return writes the enumerator for us.</summary>
public class Chain<T> : IEnumerable<T>
{
    private class Node { public T Value; public Node? Next; public Node(T v) => Value = v; }
    private Node? _head, _tail;

    public void Add(T v)
    {
        var n = new Node(v);
        if (_head == null) _head = _tail = n;
        else { _tail!.Next = n; _tail = n; }
    }

    public IEnumerator<T> GetEnumerator()
    {
        for (var n = _head; n != null; n = n.Next)
            yield return n.Value;                      // pauses here until the loop asks for the next item
    }

    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
}

/// <summary>The same thing written by hand, the way Java does it.</summary>
public class CountdownEnumerator : IEnumerator<int>
{
    private readonly int _from;
    private int _current;
    public CountdownEnumerator(int from) { _from = from; _current = from + 1; }
    public int Current => _current;
    object IEnumerator.Current => Current;
    public bool MoveNext() => --_current >= 0;
    public void Reset() => _current = _from + 1;
    public void Dispose() { }
}

public static class Program
{
    /// <summary>An IEnumerable that never stores its items: it computes them on demand.</summary>
    static IEnumerable<int> Range(int start, int end, int step)
    {
        for (int i = start; i < end; i += step) yield return i;
    }

    static IEnumerable<long> Fibonacci()                  // infinite! Only safe with Take()
    {
        long a = 0, b = 1;
        while (true) { yield return a; (a, b) = (b, a + b); }
    }

    public static void Main()
    {
        var c = new Chain<string> { "red", "green", "blue" };   // collection initializer needs IEnumerable + Add
        foreach (var s in c) Console.Write(s + " ");
        Console.WriteLine();

        using (var e = new CountdownEnumerator(3))
            while (e.MoveNext()) Console.Write(e.Current + " ");   // what foreach does under the hood
        Console.WriteLine();

        Console.WriteLine(string.Join(" ", Range(0, 20, 5)));
        Console.WriteLine($"first 10 Fibonacci: {string.Join(" ", Fibonacci().Take(10))}");

        // IEnumerable unlocks LINQ on your own structure
        Console.WriteLine($"colors longer than 3 letters: {c.Count(s => s.Length > 3)}, sorted: {string.Join(", ", c.OrderBy(s => s))}");
    }
}
