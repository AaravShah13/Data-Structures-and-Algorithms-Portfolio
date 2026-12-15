using System;
using System.Collections.Generic;

namespace Lessons.MinHeap;

/// <summary>A binary min-heap stored in an array. Children of i are 2i+1 and 2i+2; parent is (i-1)/2.</summary>
public class MinHeap
{
    private int[] _heap = new int[8];
    public int Count { get; private set; }

    public int Peek() => Count == 0 ? throw new InvalidOperationException("heap is empty") : _heap[0];

    public void Insert(int value)                         // O(log n)
    {
        if (Count == _heap.Length) Array.Resize(ref _heap, Count * 2);
        _heap[Count] = value;                             // add at the next free spot
        SiftUp(Count++);
    }

    public int RemoveMin()                                // O(log n)
    {
        int min = Peek();
        _heap[0] = _heap[--Count];                        // move the last item to the root
        SiftDown(0);
        return min;
    }

    private void SiftUp(int i)
    {
        while (i > 0)
        {
            int parent = (i - 1) / 2;
            if (_heap[parent] <= _heap[i]) break;         // heap property holds
            (_heap[i], _heap[parent]) = (_heap[parent], _heap[i]);
            i = parent;
        }
    }

    private void SiftDown(int i)
    {
        while (true)
        {
            int left = 2 * i + 1, right = left + 1, smallest = i;
            if (left < Count && _heap[left] < _heap[smallest]) smallest = left;
            if (right < Count && _heap[right] < _heap[smallest]) smallest = right;
            if (smallest == i) return;
            (_heap[i], _heap[smallest]) = (_heap[smallest], _heap[i]);
            i = smallest;
        }
    }

    // Build a heap from any array in O(n): sift down every non-leaf, from the bottom up
    public static MinHeap Heapify(int[] values)
    {
        var h = new MinHeap { _heap = new int[Math.Max(8, values.Length)], Count = values.Length };
        Array.Copy(values, h._heap, values.Length);
        for (int i = h.Count / 2 - 1; i >= 0; i--) h.SiftDown(i);
        return h;
    }

    public static int[] HeapSort(int[] values)            // O(n log n)
    {
        var h = Heapify(values);
        var output = new int[values.Length];
        for (int i = 0; i < output.Length; i++) output[i] = h.RemoveMin();
        return output;
    }

    public override string ToString() => "[" + string.Join(", ", _heap[..Count]) + "]";
}

public static class Program
{
    public static void Main()
    {
        var h = new MinHeap();
        foreach (int x in new[] { 15, 4, 9, 7, 12, 10 }) h.Insert(x);
        Console.WriteLine($"heap array: {h}, min = {h.Peek()}");
        h.Insert(3);
        Console.WriteLine($"insert 3:   {h}");
        Console.WriteLine($"RemoveMin() = {h.RemoveMin()} -> {h}");
        Console.WriteLine($"Heapify:    {MinHeap.Heapify(new[] { 9, 5, 8, 1, 3, 7 })}");
        Console.WriteLine($"heap sort:  {string.Join(", ", MinHeap.HeapSort(new[] { 9, 5, 8, 1, 3, 7 }))}");

        // .NET's built-in PriorityQueue<TElement, TPriority> is a heap too:
        var pq = new PriorityQueue<string, int>();
        pq.Enqueue("low", 5); pq.Enqueue("urgent", 1); pq.Enqueue("normal", 3);
        Console.WriteLine($"PriorityQueue.Dequeue(): {pq.Dequeue()}");
    }
}
