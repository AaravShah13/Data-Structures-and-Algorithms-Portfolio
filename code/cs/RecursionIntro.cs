using System;
using System.Collections.Generic;

namespace Lessons.RecursionIntro;

/// <summary>Recursion basics: base case + recursive case, and how memoization fixes slow recursion.</summary>
public static class Program
{
    static long Factorial(int n)
    {
        if (n <= 1) return 1;                 // base case
        return n * Factorial(n - 1);          // recursive case: a smaller problem
    }

    static int SumDigits(int n) => n < 10 ? n : n % 10 + SumDigits(n / 10);

    static int calls = 0;
    static long FibSlow(int n)                // O(2^n): recomputes the same values again and again
    {
        calls++;
        return n < 2 ? n : FibSlow(n - 1) + FibSlow(n - 2);
    }

    static readonly Dictionary<int, long> Memo = new();
    static long FibMemo(int n)                // O(n): remember answers we've already found
    {
        if (n < 2) return n;
        if (Memo.TryGetValue(n, out long known)) return known;
        long result = FibMemo(n - 1) + FibMemo(n - 2);
        Memo[n] = result;
        return result;
    }

    static bool IsPalindrome(string s) =>     // compare the ends, then recurse on the middle
        s.Length <= 1 || (s[0] == s[^1] && IsPalindrome(s[1..^1]));

    static long Power(long b, int exp)        // fast exponentiation: O(log n) by halving
    {
        if (exp == 0) return 1;
        long half = Power(b, exp / 2);
        return exp % 2 == 0 ? half * half : half * half * b;
    }

    public static void Main()
    {
        Console.WriteLine($"Factorial(10) = {Factorial(10)}");
        Console.WriteLine($"SumDigits(98765) = {SumDigits(98765)}");
        Console.WriteLine($"FibSlow(25) = {FibSlow(25)} using {calls} calls");
        Console.WriteLine($"FibMemo(80) = {FibMemo(80)} using about 80 calls");
        Console.WriteLine($"IsPalindrome(\"racecar\") = {IsPalindrome("racecar")}");
        Console.WriteLine($"Power(2, 40) = {Power(2, 40)}");
        // Note: in C# a stack overflow cannot be caught. It crashes the whole program,
        // so always make sure every recursive path reaches a base case.
    }
}
