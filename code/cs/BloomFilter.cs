using System;
using System.Collections;
using System.Linq;
using System.Text;

namespace Lessons.BloomFilter;

/// <summary>A Bloom filter: a bit array plus k hash functions. "No" is certain; "yes" might be a false positive.</summary>
public class BloomFilter
{
    private readonly BitArray _bits;
    public int M { get; }          // number of bits
    public int K { get; }          // number of hash functions

    public BloomFilter(int m, int k) { M = m; K = k; _bits = new BitArray(m); }

    /// <summary>Pick m and k for n expected items and a target false-positive rate p.</summary>
    public static BloomFilter ForCapacity(int n, double p)
    {
        int m = (int)Math.Ceiling(-n * Math.Log(p) / (Math.Log(2) * Math.Log(2)));
        int k = Math.Max(1, (int)Math.Round((double)m / n * Math.Log(2)));
        return new BloomFilter(m, k);
    }

    // FNV-1a hash with a seed, so we can make many different hash functions
    private static uint Fnv(byte[] data, uint seed)
    {
        uint h = 0x811C9DC5 ^ seed;
        foreach (byte b in data) { h ^= b; h *= 0x01000193; }
        return h;
    }

    // Double hashing: the i-th hash is h1 + i*h2, which is as good as k independent hashes
    private int Position(byte[] data, int i)
    {
        uint h1 = Fnv(data, 0), h2 = Fnv(data, 0x5bd1e995) | 1;
        return (int)((h1 + (uint)i * h2) % (uint)M);
    }

    public void Add(string item)
    {
        var data = Encoding.UTF8.GetBytes(item);
        for (int i = 0; i < K; i++) _bits[Position(data, i)] = true;
    }

    public bool MightContain(string item)
    {
        var data = Encoding.UTF8.GetBytes(item);
        for (int i = 0; i < K; i++) if (!_bits[Position(data, i)]) return false;   // any 0 bit = definitely not
        return true;
    }

    public int BitsSet => _bits.Cast<bool>().Count(b => b);
}

public static class Program
{
    public static void Main()
    {
        var small = new BloomFilter(32, 3);
        foreach (var w in new[] { "apple", "banana", "cherry" }) small.Add(w);
        Console.WriteLine($"m=32, k=3 bits set: {small.BitsSet}");
        Console.WriteLine($"apple? {small.MightContain("apple")}, grape? {small.MightContain("grape")}");

        var f = BloomFilter.ForCapacity(10_000, 0.01);
        for (int i = 0; i < 10_000; i++) f.Add("user" + i);
        int falsePositives = 0;
        for (int i = 10_000; i < 20_000; i++) if (f.MightContain("user" + i)) falsePositives++;
        Console.WriteLine($"n=10,000, m={f.M:N0} bits ({f.M / 8192.0:F1} KB), k={f.K}: false positive rate {falsePositives / 100.0:F2}% (target 1%)");
    }
}
