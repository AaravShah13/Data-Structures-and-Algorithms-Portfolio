using System;
using System.Collections.Generic;
using System.Text;

namespace Lessons.Interfaces;

public interface IStack<T>
{
    void Push(T item);
    T Pop();
    T Peek();
    int Count { get; }
    bool IsEmpty => Count == 0;                      // a default interface member: has a body
}

/// <summary>Array-backed: fast and compact, occasional resize.</summary>
public class ArrayStack<T> : IStack<T>
{
    private T[] _data = new T[4];
    public int Count { get; private set; }
    public void Push(T item) { if (Count == _data.Length) Array.Resize(ref _data, Count * 2); _data[Count++] = item; }
    public T Pop() { T v = Peek(); _data[--Count] = default!; return v; }
    public T Peek() => Count > 0 ? _data[Count - 1] : throw new InvalidOperationException("stack is empty");
}

/// <summary>Linked: no resizing, one node per item.</summary>
public class LinkedStack<T> : IStack<T>
{
    private record Node(T Value, Node? Next);
    private Node? _top;
    public int Count { get; private set; }
    public void Push(T item) { _top = new Node(item, _top); Count++; }
    public T Pop() { T v = Peek(); _top = _top!.Next; Count--; return v; }
    public T Peek() => _top != null ? _top.Value : throw new InvalidOperationException("stack is empty");
}

// A class can implement several interfaces at once
public interface IShape { double Area(); }
public interface INamed { string Name { get; } }
public record Circle(double R) : IShape, INamed { public double Area() => Math.PI * R * R; public string Name => "circle"; }
public record Square(double Side) : IShape, INamed { public double Area() => Side * Side; public string Name => "square"; }

public static class Program
{
    // This method only knows about the interface, not which class it got
    static string Reverse(string s, IStack<char> stack)
    {
        foreach (char c in s) stack.Push(c);
        var sb = new StringBuilder();
        while (!stack.IsEmpty) sb.Append(stack.Pop());
        return sb.ToString();
    }

    public static void Main()
    {
        Console.WriteLine($"ArrayStack:  {Reverse("interfaces", new ArrayStack<char>())}");
        Console.WriteLine($"LinkedStack: {Reverse("interfaces", new LinkedStack<char>())}");

        var shapes = new List<IShape> { new Circle(1), new Square(2), new Circle(0.5) };
        foreach (var s in shapes) Console.WriteLine($"{((INamed)s).Name} area {s.Area():F2}");

        // The same idea in the standard library: declare the interface, pick any implementation
        IList<int> list = new List<int> { 3, 1, 2 };
        ICollection<int> set = new SortedSet<int>(list);
        Console.WriteLine($"ICollection (SortedSet behind it): {string.Join(", ", set)}");
    }
}
