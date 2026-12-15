using System;
using System.Collections;
using System.Collections.Generic;

namespace Lessons.CircularDeque;

/// <summary>A double-ended queue on a circular array: O(1) add/remove at both ends.</summary>
public class CircularDeque<T> : IEnumerable<T>
{
    private T[] _data = new T[4];
    private int _head;                       // index of the first item
    public int Count { get; private set; }

    private int Index(int i) => (_head + i) % _data.Length;   // wrap around

    public void AddFirst(T value)
    {
        Grow();
        _head = (_head - 1 + _data.Length) % _data.Length;    // step back, wrapping
        _data[_head] = value;
        Count++;
    }

    public void AddLast(T value)
    {
        Grow();
        _data[Index(Count)] = value;
        Count++;
    }

    public T RemoveFirst()
    {
        if (Count == 0) throw new InvalidOperationException("deque is empty");
        T v = _data[_head];
        _data[_head] = default!;
        _head = (_head + 1) % _data.Length;
        Count--;
        return v;
    }

    public T RemoveLast()
    {
        if (Count == 0) throw new InvalidOperationException("deque is empty");
        int last = Index(Count - 1);
        T v = _data[last];
        _data[last] = default!;
        Count--;
        return v;
    }

    public T PeekFirst() => Count > 0 ? _data[_head] : throw new InvalidOperationException("deque is empty");
    public T PeekLast() => Count > 0 ? _data[Index(Count - 1)] : throw new InvalidOperationException("deque is empty");

    // When full, copy into a bigger array, unwrapping so the head lands at index 0
    private void Grow()
    {
        if (Count < _data.Length) return;
        var bigger = new T[_data.Length * 2];
        for (int i = 0; i < Count; i++) bigger[i] = _data[Index(i)];
        _data = bigger;
        _head = 0;
    }

    public IEnumerator<T> GetEnumerator() { for (int i = 0; i < Count; i++) yield return _data[Index(i)]; }
    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();

    public override string ToString() => $"[{string.Join(", ", this)}]  (head={_head}, capacity={_data.Length})";
}

public static class Program
{
    /// <summary>Classic deque use: sliding-window maximum in O(n). The deque holds indexes with decreasing values.</summary>
    static int[] SlidingMax(int[] a, int k)
    {
        var output = new int[a.Length - k + 1];
        var dq = new CircularDeque<int>();
        for (int i = 0; i < a.Length; i++)
        {
            if (dq.Count > 0 && dq.PeekFirst() <= i - k) dq.RemoveFirst();       // fell out of the window
            while (dq.Count > 0 && a[dq.PeekLast()] <= a[i]) dq.RemoveLast();   // smaller ones can never win
            dq.AddLast(i);
            if (i >= k - 1) output[i - k + 1] = a[dq.PeekFirst()];
        }
        return output;
    }

    static bool IsPalindrome(string s)
    {
        var d = new CircularDeque<char>();
        foreach (char c in s) d.AddLast(c);
        while (d.Count > 1) if (d.RemoveFirst() != d.RemoveLast()) return false;
        return true;
    }

    public static void Main()
    {
        var d = new CircularDeque<string>();
        d.AddLast("b"); d.AddLast("c"); d.AddFirst("a");
        Console.WriteLine(d);
        d.AddFirst("z"); d.AddLast("d");                     // forces a resize
        Console.WriteLine(d);
        Console.WriteLine($"RemoveFirst={d.RemoveFirst()}, RemoveLast={d.RemoveLast()} -> {d}");
        Console.WriteLine($"palindrome check \"racecar\": {IsPalindrome("racecar")}, \"robot\": {IsPalindrome("robot")}");
        Console.WriteLine($"sliding max (k=3) of [1,3,-1,-3,5,3,6,7]: {string.Join(", ", SlidingMax(new[] { 1, 3, -1, -3, 5, 3, 6, 7 }, 3))}");
    }
}
