using System;

namespace Lessons.AlgorithmEfficiency;

/// <summary>Counting steps to see Big-O in action: O(1), O(log n), O(n), O(n log n), O(n^2).</summary>
public static class Program
{
    static long Constant(int n) => 1;                                // O(1)

    static long Logarithmic(int n)                                   // O(log n): halve each time
    {
        long steps = 0;
        for (int i = n; i > 1; i /= 2) steps++;
        return steps;
    }

    static long Linear(int n)                                        // O(n): one loop
    {
        long steps = 0;
        for (int i = 0; i < n; i++) steps++;
        return steps;
    }

    static long Linearithmic(int n)                                  // O(n log n): loop × halving loop
    {
        long steps = 0;
        for (int i = 0; i < n; i++)
            for (int j = n; j > 1; j /= 2) steps++;
        return steps;
    }

    static long Quadratic(int n)                                     // O(n^2): loop inside a loop
    {
        long steps = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) steps++;
        return steps;
    }

    public static void Main()
    {
        Console.WriteLine($"{"n",8} {"O(1)",6} {"O(logn)",8} {"O(n)",8} {"O(n log n)",12} {"O(n^2)",14}");
        foreach (int n in new[] { 10, 100, 1_000, 10_000 })
            Console.WriteLine($"{n,8} {Constant(n),6} {Logarithmic(n),8} {Linear(n),8} {Linearithmic(n),12} {Quadratic(n),14}");
        Console.WriteLine("Each 10x bigger n: O(n) grows 10x, O(n^2) grows 100x, O(log n) barely moves.");
    }
}
