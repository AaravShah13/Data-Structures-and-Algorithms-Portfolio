using System;
using System.Collections.Generic;
using System.Text;

namespace Lessons.Trie;

/// <summary>A trie (prefix tree) for fast word lookup and autocomplete.</summary>
public class Trie
{
    private class Node
    {
        public readonly SortedDictionary<char, Node> Children = new();   // keeps letters sorted
        public bool IsWord;
    }

    private readonly Node _root = new();
    public int Count { get; private set; }

    public void Insert(string word)                         // O(L)
    {
        Node n = _root;
        foreach (char c in word)
        {
            if (!n.Children.TryGetValue(c, out Node? next))
                n.Children[c] = next = new Node();          // create missing nodes
            n = next;
        }
        if (!n.IsWord) { n.IsWord = true; Count++; }
    }

    // Follow the letters; returns null if the path doesn't exist
    private Node? Find(string prefix)
    {
        Node? n = _root;
        foreach (char c in prefix)
            if (!n.Children.TryGetValue(c, out n)) return null;
        return n;
    }

    public bool Contains(string word) => Find(word)?.IsWord == true;
    public bool StartsWith(string prefix) => Find(prefix) != null;

    // Autocomplete: every word that begins with the prefix, in alphabetical order
    public List<string> WordsWithPrefix(string prefix)
    {
        var output = new List<string>();
        Node? n = Find(prefix);
        if (n != null) Collect(n, new StringBuilder(prefix), output);
        return output;
    }

    private static void Collect(Node n, StringBuilder sb, List<string> output)
    {
        if (n.IsWord) output.Add(sb.ToString());
        foreach (var (c, child) in n.Children)
        {
            sb.Append(c);
            Collect(child, sb, output);
            sb.Length--;                                    // backtrack
        }
    }

    public bool Delete(string word) => Delete(_root, word, 0);

    // Unmark the word, and prune nodes that no longer lead anywhere
    private bool Delete(Node n, string word, int i)
    {
        if (i == word.Length)
        {
            if (!n.IsWord) return false;
            n.IsWord = false;
            Count--;
            return true;
        }
        if (!n.Children.TryGetValue(word[i], out Node? child) || !Delete(child, word, i + 1)) return false;
        if (!child.IsWord && child.Children.Count == 0) n.Children.Remove(word[i]);
        return true;
    }
}

public static class Program
{
    public static void Main()
    {
        var t = new Trie();
        foreach (var w in new[] { "car", "cart", "carbon", "cat", "dog", "do", "dot" }) t.Insert(w);
        Console.WriteLine($"words: {t.Count}");
        Console.WriteLine($"Contains \"car\"?  {t.Contains("car")}");
        Console.WriteLine($"Contains \"ca\"?   {t.Contains("ca")} (prefix only)");
        Console.WriteLine($"StartsWith \"ca\"? {t.StartsWith("ca")}");
        Console.WriteLine($"autocomplete \"car\": {string.Join(", ", t.WordsWithPrefix("car"))}");
        Console.WriteLine($"autocomplete \"do\":  {string.Join(", ", t.WordsWithPrefix("do"))}");
        t.Delete("cart");
        Console.WriteLine($"after deleting \"cart\": {string.Join(", ", t.WordsWithPrefix("c"))}");
    }
}
