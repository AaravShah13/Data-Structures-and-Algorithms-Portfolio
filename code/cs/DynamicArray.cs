using System;
using System.Collections;
using System.Collections.Generic;

namespace Lessons.DynamicArray;

/// <summary>A growable array, like List&lt;T&gt;: O(1) indexing, amortized O(1) add, doubles when full.</summary>
public class DynamicArray<T> : IEnumerable<T>
{
    private T[] _data = new T[4];
    private int _size;

    public int Count => _size;
    public int Capacity => _data.Length;

    // An indexer lets callers write arr[i] like a normal array
    public T this[int index]
    {
        get { CheckIndex(index, _size); return _data[index]; }   // O(1)
        set { CheckIndex(index, _size); _data[index] = value; }
    }

    public void Add(T value) => Insert(_size, value);

    public void Insert(int index, T value)
    {
        CheckIndex(index, _size + 1);
        if (_size == _data.Length) Grow();
        // shift items right to open a gap: O(n - index)
        Array.Copy(_data, index, _data, index + 1, _size - index);
        _data[index] = value;
        _size++;
    }

    public T RemoveAt(int index)
    {
        CheckIndex(index, _size);
        T removed = _data[index];
        Array.Copy(_data, index + 1, _data, index, _size - index - 1);   // close the gap
        _data[--_size] = default!;
        return removed;
    }

    public int IndexOf(T value)
    {
        for (int i = 0; i < _size; i++)
            if (EqualityComparer<T>.Default.Equals(_data[i], value)) return i;
        return -1;
    }

    private void Grow() => Array.Resize(ref _data, _data.Length * 2);   // the occasional O(n) copy

    private static void CheckIndex(int index, int limit)
    {
        if (index < 0 || index >= limit) throw new ArgumentOutOfRangeException(nameof(index));
    }

    public IEnumerator<T> GetEnumerator()
    {
        for (int i = 0; i < _size; i++) yield return _data[i];
    }
    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();

    public override string ToString() => "[" + string.Join(", ", this) + "]";
}

public static class Program
{
    public static void Main()
    {
        var arr = new DynamicArray<int>();
        for (int i = 1; i <= 5; i++)
        {
            arr.Add(i * 10);
            Console.WriteLine($"add {i * 10} -> {arr}  count={arr.Count} capacity={arr.Capacity}");
        }
        arr.Insert(1, 15);
        Console.WriteLine($"insert 15 at 1 -> {arr}");
        Console.WriteLine($"RemoveAt(0) = {arr.RemoveAt(0)} -> {arr}");
        Console.WriteLine($"arr[2] = {arr[2]}, IndexOf(40) = {arr.IndexOf(40)}");
        int total = 0;
        foreach (int x in arr) total += x;
        Console.WriteLine($"sum = {total}");
    }
}
