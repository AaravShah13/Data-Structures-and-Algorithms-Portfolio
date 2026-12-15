using System;
using System.Collections.Generic;
using System.Linq;

namespace Lessons.LRUCache;

/// <summary>An LRU cache: a dictionary for O(1) lookup plus a linked list ordered by recent use.</summary>
public class LruCache<TKey, TValue> where TKey : notnull
{
    private readonly int _capacity;
    private readonly Dictionary<TKey, LinkedListNode<(TKey Key, TValue Value)>> _map = new();
    private readonly LinkedList<(TKey Key, TValue Value)> _order = new();   // First = most recent

    public LruCache(int capacity) => _capacity = capacity;

    public bool TryGet(TKey key, out TValue value)       // O(1)
    {
        if (!_map.TryGetValue(key, out var node)) { value = default!; return false; }   // miss
        _order.Remove(node);                              // LinkedList.Remove(node) is O(1)
        _order.AddFirst(node);                            // it was just used
        value = node.Value.Value;
        return true;
    }

    public void Put(TKey key, TValue value)              // O(1)
    {
        if (_map.TryGetValue(key, out var existing))
        {
            _order.Remove(existing);
        }
        else if (_map.Count == _capacity)                 // full: evict the least recently used
        {
            var lru = _order.Last!;
            _order.RemoveLast();
            _map.Remove(lru.Value.Key);
            Console.WriteLine($"    evict {lru.Value.Key}");
        }
        _map[key] = _order.AddFirst((key, value));
    }

    public override string ToString() => "[MRU] " + string.Join(", ", _order.Select(e => $"{e.Key}={e.Value}")) + " [LRU]";
}

public static class Program
{
    public static void Main()
    {
        var cache = new LruCache<string, int>(3);
        cache.Put("a", 1); cache.Put("b", 2); cache.Put("c", 3);
        Console.WriteLine(cache);
        cache.TryGet("a", out int a);
        Console.WriteLine($"get a -> {a}   {cache}");
        Console.WriteLine("put d:");
        cache.Put("d", 4);                                // b is least recent, so it goes
        Console.WriteLine(cache);
        Console.WriteLine($"get b -> hit? {cache.TryGet("b", out _)} (miss)");
    }
}
