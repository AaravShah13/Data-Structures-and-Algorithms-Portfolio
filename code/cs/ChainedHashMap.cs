using System;
using System.Collections.Generic;
using System.Text;

namespace Lessons.ChainedHashMap;

/// <summary>A hash map with separate chaining: an array of buckets, each a linked list of entries.</summary>
public class ChainedHashMap<TKey, TValue> where TKey : notnull
{
    private class Entry
    {
        public readonly TKey Key;
        public TValue Value;
        public Entry? Next;
        public Entry(TKey key, TValue value, Entry? next) { Key = key; Value = value; Next = next; }
    }

    private Entry?[] _buckets = new Entry?[8];
    private const double MaxLoad = 0.75;
    public int Count { get; private set; }
    public int Capacity => _buckets.Length;
    public double LoadFactor => (double)Count / _buckets.Length;

    // Turn any key into a bucket index; masking off the sign bit keeps it non-negative
    private static int IndexFor(TKey key, int capacity) => (key.GetHashCode() & 0x7FFFFFFF) % capacity;

    public void Put(TKey key, TValue value)                 // average O(1)
    {
        int i = IndexFor(key, _buckets.Length);
        for (var e = _buckets[i]; e != null; e = e.Next)
            if (EqualityComparer<TKey>.Default.Equals(e.Key, key)) { e.Value = value; return; }   // update
        _buckets[i] = new Entry(key, value, _buckets[i]);   // insert at the front of the chain
        if (++Count > MaxLoad * _buckets.Length) Resize();
    }

    public bool TryGet(TKey key, out TValue value)
    {
        for (var e = _buckets[IndexFor(key, _buckets.Length)]; e != null; e = e.Next)
            if (EqualityComparer<TKey>.Default.Equals(e.Key, key)) { value = e.Value; return true; }
        value = default!;
        return false;
    }

    public bool ContainsKey(TKey key) => TryGet(key, out _);

    public bool Remove(TKey key)
    {
        int i = IndexFor(key, _buckets.Length);
        Entry? prev = null;
        for (var e = _buckets[i]; e != null; prev = e, e = e.Next)
        {
            if (!EqualityComparer<TKey>.Default.Equals(e.Key, key)) continue;
            if (prev == null) _buckets[i] = e.Next; else prev.Next = e.Next;
            Count--;
            return true;
        }
        return false;
    }

    // Double the bucket array and re-hash every entry: O(n), but rare, so O(1) amortized
    private void Resize()
    {
        var old = _buckets;
        _buckets = new Entry?[old.Length * 2];
        foreach (var head in old)
        {
            for (var e = head; e != null;)
            {
                var next = e.Next;
                int i = IndexFor(e.Key, _buckets.Length);
                e.Next = _buckets[i];
                _buckets[i] = e;
                e = next;
            }
        }
    }

    public void PrintBuckets()
    {
        for (int i = 0; i < _buckets.Length; i++)
        {
            var sb = new StringBuilder($"  [{i,2}]");
            for (var e = _buckets[i]; e != null; e = e.Next) sb.Append($" -> {e.Key}={e.Value}");
            Console.WriteLine(sb);
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var ages = new ChainedHashMap<int, string>();          // int keys hash to themselves, so output is stable
        int[] ids = { 3, 11, 19, 6, 22, 7 };
        foreach (int id in ids) ages.Put(id, $"student{id}");
        Console.WriteLine($"size {ages.Count}, load factor {ages.LoadFactor}");
        ages.PrintBuckets();                                   // 3, 11 and 19 all collide in bucket 3
        ages.Put(3, "updated");
        ages.Remove(11);
        ages.TryGet(3, out var v);
        Console.WriteLine($"3={v}, contains 11? {ages.ContainsKey(11)}, size {ages.Count}");
        ages.Put(40, "x"); ages.Put(41, "y");                  // 7 > 0.75 * 8, so it resizes to 16
        Console.WriteLine($"after resize: {ages.Capacity} buckets, load factor {ages.LoadFactor}");

        // In real code, use the library version:
        var real = new Dictionary<string, int>();
        foreach (var w in "the cat and the hat".Split(' ')) real[w] = real.GetValueOrDefault(w) + 1;
        Console.WriteLine($"Dictionary word count: the={real["the"]}, cat={real["cat"]}");
    }
}
