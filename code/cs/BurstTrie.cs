using System;
using System.Collections.Generic;

namespace Lessons.BurstTrie;

/// <summary>A burst trie: trie nodes at the top, small sorted "containers" of suffixes at the bottom.
/// When a container grows past a limit it "bursts" into a trie node with new containers below.</summary>
public class BurstTrie
{
    public const int Limit = 4;

    private class TrieNode
    {
        public readonly SortedDictionary<char, object> Children = new();   // TrieNode or Container
        public bool EndsHere;                                               // a word ends exactly here
    }

    private class Container
    {
        public readonly SortedSet<string> Suffixes = new(StringComparer.Ordinal);
    }

    private readonly TrieNode _root = new();
    public int Bursts { get; private set; }

    public void Insert(string word)
    {
        TrieNode node = _root;
        for (int i = 0; ; i++)
        {
            if (i == word.Length) { node.EndsHere = true; return; }
            char c = word[i];
            if (!node.Children.TryGetValue(c, out var child)) node.Children[c] = child = new Container();
            if (child is TrieNode t) { node = t; continue; }

            var box = (Container)child;
            box.Suffixes.Add(word[(i + 1)..]);                  // store only what's after c
            if (box.Suffixes.Count > Limit) node.Children[c] = Burst(box);
            return;
        }
    }

    // Replace a full container with a trie node, sorting its suffixes into new containers
    private TrieNode Burst(Container box)
    {
        Bursts++;
        var t = new TrieNode();
        foreach (var s in box.Suffixes)
        {
            if (s.Length == 0) { t.EndsHere = true; continue; }
            if (!t.Children.TryGetValue(s[0], out var sub)) t.Children[s[0]] = sub = new Container();
            ((Container)sub).Suffixes.Add(s[1..]);
        }
        return t;
    }

    public bool Contains(string word)
    {
        TrieNode node = _root;
        for (int i = 0; ; i++)
        {
            if (i == word.Length) return node.EndsHere;
            if (!node.Children.TryGetValue(word[i], out var child)) return false;
            if (child is Container box) return box.Suffixes.Contains(word[(i + 1)..]);
            node = (TrieNode)child;
        }
    }

    public List<string> SortedWords()
    {
        var output = new List<string>();
        Collect(_root, "", output);
        return output;
    }

    private static void Collect(TrieNode node, string prefix, List<string> output)
    {
        if (node.EndsHere) output.Add(prefix);
        foreach (var (c, child) in node.Children)
        {
            if (child is TrieNode t) Collect(t, prefix + c, output);
            else foreach (var s in ((Container)child).Suffixes) output.Add(prefix + c + s);
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var bt = new BurstTrie();
        foreach (var w in new[] { "cat", "car", "cart", "care", "card", "cab", "dog", "do", "dot", "c", "zebra" }) bt.Insert(w);
        Console.WriteLine($"bursts: {bt.Bursts} (the 'c' container went past {BurstTrie.Limit} suffixes)");
        Console.WriteLine($"sorted: {string.Join(", ", bt.SortedWords())}");
        Console.WriteLine($"contains card? {bt.Contains("card")}, ca? {bt.Contains("ca")}, c? {bt.Contains("c")}");
    }
}
