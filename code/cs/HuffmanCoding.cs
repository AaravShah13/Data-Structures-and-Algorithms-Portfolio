using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Lessons.HuffmanCoding;

/// <summary>A leaf holds a character; an internal node just joins two subtrees.</summary>
public record Node(char Ch, int Freq, Node? Left, Node? Right)
{
    public bool IsLeaf => Left == null;
    public char MinChar => IsLeaf ? Ch : (char)Math.Min(Left!.MinChar, Right!.MinChar);
}

/// <summary>Huffman coding: frequent characters get short bit codes, rare ones get long codes.</summary>
public static class Huffman
{
    public static Node BuildTree(string text)
    {
        // Min-heap by frequency (ties broken by character so the output is repeatable)
        var pq = new PriorityQueue<Node, (int, char)>();
        foreach (var g in text.GroupBy(c => c).OrderBy(g => g.Key))
            pq.Enqueue(new Node(g.Key, g.Count(), null, null), (g.Count(), g.Key));
        if (pq.Count == 1) pq.Enqueue(new Node('\0', 0, null, null), (0, '\0'));   // edge case: one distinct char

        // Repeatedly join the two rarest subtrees
        while (pq.Count > 1)
        {
            Node a = pq.Dequeue(), b = pq.Dequeue();
            var joined = new Node('\0', a.Freq + b.Freq, a, b);
            pq.Enqueue(joined, (joined.Freq, joined.MinChar));
        }
        return pq.Dequeue();
    }

    // Left edge = 0, right edge = 1; a leaf's path is its code
    public static void BuildCodes(Node n, string path, IDictionary<char, string> codes)
    {
        if (n.IsLeaf) { codes[n.Ch] = path; return; }
        BuildCodes(n.Left!, path + "0", codes);
        BuildCodes(n.Right!, path + "1", codes);
    }

    public static string Encode(string text, IDictionary<char, string> codes) => string.Concat(text.Select(c => codes[c]));

    // Walk the tree bit by bit; every leaf reached is one character. No code is a prefix of another.
    public static string Decode(string bits, Node root)
    {
        var sb = new StringBuilder();
        Node n = root;
        foreach (char b in bits)
        {
            n = b == '0' ? n.Left! : n.Right!;
            if (n.IsLeaf) { sb.Append(n.Ch); n = root; }
        }
        return sb.ToString();
    }
}

public static class Program
{
    public static void Main()
    {
        string text = "abracadabra alakazam";
        var root = Huffman.BuildTree(text);
        var codes = new SortedDictionary<char, string>();
        Huffman.BuildCodes(root, "", codes);
        foreach (var (c, code) in codes) Console.WriteLine($"  '{c}' -> {code}");

        string bits = Huffman.Encode(text, codes);
        Console.WriteLine($"encoded: {bits}");
        Console.WriteLine($"decoded: {Huffman.Decode(bits, root)}");
        Console.WriteLine($"{bits.Length} bits vs {text.Length * 8} bits as 8-bit chars ({100.0 * (1 - bits.Length / (text.Length * 8.0)):F0}% smaller)");
    }
}
