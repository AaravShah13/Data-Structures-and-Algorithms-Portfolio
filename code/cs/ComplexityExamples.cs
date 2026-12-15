using System;

namespace Lessons.ComplexityExamples;

/// <summary>Small functions with known complexities. Each counts its own "steps" so you can watch them grow.</summary>
public static class Complexity
{
    public static long Steps;

    public static int Constant(int[] a) { Steps++; return a[0]; }                       // O(1)

    public static int Logarithmic(int n)                                                 // O(log n): i doubles
    {
        int count = 0;
        for (int i = 1; i < n; i *= 2) { Steps++; count++; }
        return count;
    }

    public static long Linear(int[] a) { long s = 0; foreach (int x in a) { Steps++; s += x; } return s; }   // O(n)

    public static int Quadratic(int[] a)                                                 // O(n^2): all pairs
    {
        int pairs = 0;
        for (int i = 0; i < a.Length; i++)
            for (int j = i + 1; j < a.Length; j++) { Steps++; if (a[i] == a[j]) pairs++; }
        return pairs;
    }

    public static void Linearithmic(int[] a, int lo, int hi)                             // O(n log n): halve + linear work
    {
        if (hi - lo <= 1) return;
        int mid = (lo + hi) / 2;
        Linearithmic(a, lo, mid);
        Linearithmic(a, mid, hi);
        Steps += hi - lo;                                                                // the "merge" step
    }

    public static long Exponential(int n) { Steps++; return n < 2 ? n : Exponential(n - 1) + Exponential(n - 2); }   // O(2^n)

    // Amortized: a dynamic array that doubles. Total copies stay under 2n, so O(1) per add on average.
    public static long AmortizedCopies(int n)
    {
        long copies = 0; int capacity = 1, size = 0;
        for (int i = 0; i < n; i++)
        {
            if (size == capacity) { copies += size; capacity *= 2; }
            size++;
        }
        return copies;
    }
}

public static class Program
{
    public static void Main()
    {
        Console.WriteLine($"{"n",8} {"log n",8} {"n",8} {"n log n",10} {"n^2",12}");
        for (int n = 16; n <= 4096; n *= 4)
        {
            var a = new int[n];
            var s = new long[4];
            Complexity.Steps = 0; Complexity.Logarithmic(n); s[0] = Complexity.Steps;
            Complexity.Steps = 0; Complexity.Linear(a); s[1] = Complexity.Steps;
            Complexity.Steps = 0; Complexity.Linearithmic(a, 0, n); s[2] = Complexity.Steps;
            Complexity.Steps = 0; Complexity.Quadratic(a); s[3] = Complexity.Steps;
            Console.WriteLine($"{n,8} {s[0],8} {s[1],8} {s[2],10} {s[3],12}");
        }
        for (int n = 10; n <= 25; n += 5)
        {
            Complexity.Steps = 0; Complexity.Exponential(n);
            Console.WriteLine($"fib({n}): {Complexity.Steps:N0} calls (2^n growth)");
        }
        for (int n = 1000; n <= 1_000_000; n *= 10)
            Console.WriteLine($"{n:N0} adds to a doubling array: {Complexity.AmortizedCopies(n):N0} copies ({Complexity.AmortizedCopies(n) / (double)n:F2} per add)");
    }
}
