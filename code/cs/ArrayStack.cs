using System;

namespace Lessons.ArrayStack;

/// <summary>A stack backed by a growable array. The top is the end of the array.</summary>
public class ArrayStack<T>
{
    private T[] _data = new T[8];
    public int Count { get; private set; }
    public bool IsEmpty => Count == 0;

    public void Push(T value)                           // O(1) amortized
    {
        if (Count == _data.Length) Array.Resize(ref _data, Count * 2);
        _data[Count++] = value;
    }

    public T Pop()                                      // O(1)
    {
        if (IsEmpty) throw new InvalidOperationException("Stack is empty");
        T value = _data[--Count];
        _data[Count] = default!;
        return value;
    }

    public T Peek() => IsEmpty ? throw new InvalidOperationException("Stack is empty") : _data[Count - 1];
}

public static class Program
{
    // Classic use: check that brackets are balanced, e.g. "{[()()]}"
    static bool IsBalanced(string text)
    {
        var stack = new ArrayStack<char>();
        foreach (char c in text)
        {
            if (c is '(' or '[' or '{') stack.Push(c);
            else if (c is ')' or ']' or '}')
            {
                if (stack.IsEmpty) return false;
                char open = stack.Pop();
                if ((c, open) is not ((')', '(') or (']', '[') or ('}', '{'))) return false;
            }
        }
        return stack.IsEmpty;
    }

    static string Reverse(string s)
    {
        var stack = new ArrayStack<char>();
        foreach (char c in s) stack.Push(c);
        var result = new char[s.Length];
        for (int i = 0; i < result.Length; i++) result[i] = stack.Pop();
        return new string(result);
    }

    public static void Main()
    {
        var s = new ArrayStack<int>();
        s.Push(4); s.Push(9); s.Push(2);
        Console.WriteLine($"Peek = {s.Peek()}, Count = {s.Count}");
        Console.WriteLine($"Pop = {s.Pop()}, Pop = {s.Pop()}");
        foreach (var t in new[] { "{[()()]}", "([)]", "(((" })
            Console.WriteLine($"{t} balanced? {IsBalanced(t)}");
        Console.WriteLine($"Reverse(\"stack\") = {Reverse("stack")}");
    }
}
