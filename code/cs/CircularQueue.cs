using System;
using System.Text;

namespace Lessons.CircularQueue;

/// <summary>A FIFO queue on a circular array: both ends move forward and wrap around with % capacity.</summary>
public class CircularQueue<T>
{
    private T[] _data;
    private int _front;      // index of the first item
    public int Count { get; private set; }
    public bool IsEmpty => Count == 0;

    public CircularQueue(int capacity = 4) => _data = new T[capacity];

    public void Enqueue(T value)                         // O(1) amortized
    {
        if (Count == _data.Length) Grow();
        int rear = (_front + Count) % _data.Length;      // wraps to the start when it passes the end
        _data[rear] = value;
        Count++;
    }

    public T Dequeue()                                   // O(1): no shifting!
    {
        if (IsEmpty) throw new InvalidOperationException("queue is empty");
        T value = _data[_front];
        _data[_front] = default!;
        _front = (_front + 1) % _data.Length;
        Count--;
        return value;
    }

    public T Peek() => IsEmpty ? throw new InvalidOperationException("queue is empty") : _data[_front];

    // Copy items into a bigger array, unwrapping them so front starts at 0 again
    private void Grow()
    {
        var bigger = new T[_data.Length * 2];
        for (int i = 0; i < Count; i++) bigger[i] = _data[(_front + i) % _data.Length];
        _data = bigger;
        _front = 0;
    }

    public override string ToString()
    {
        var sb = new StringBuilder("front [");
        for (int i = 0; i < Count; i++) sb.Append(i > 0 ? ", " : "").Append(_data[(_front + i) % _data.Length]);
        return sb.Append("] rear").ToString();
    }
}

public static class Program
{
    public static void Main()
    {
        var q = new CircularQueue<string>(4);
        q.Enqueue("Ann"); q.Enqueue("Ben"); q.Enqueue("Cal");
        Console.WriteLine(q);
        Console.WriteLine($"Dequeue -> {q.Dequeue()}; {q}");
        q.Enqueue("Dee"); q.Enqueue("Eli");               // wraps around the end of the array
        Console.WriteLine($"after wrap-around: {q}");
        q.Enqueue("Fay");                                  // full: grows to capacity 8
        Console.WriteLine($"after growing:     {q}");
        while (!q.IsEmpty) Console.Write(q.Dequeue() + " ");
        Console.WriteLine("(first in, first out)");
    }
}
