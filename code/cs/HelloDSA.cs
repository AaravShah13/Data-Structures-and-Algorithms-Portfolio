using System;
using System.Linq;

namespace Lessons.HelloDSA;

/// <summary>
/// Your first program. Paste into Program.cs and run:   dotnet run
/// Every lesson file looks like this: a Program class with a Main method that runs a demo.
/// </summary>
public static class Program
{
    // A tiny helper method: methods keep code organized and reusable.
    static int Sum(int[] numbers)
    {
        int total = 0;
        foreach (int x in numbers) total += x;
        return total;
    }

    public static void Main(string[] args)
    {
        Console.WriteLine("Hello, Data Structures!");

        int[] scores = { 90, 85, 77, 100 };
        Console.WriteLine($"Number of scores: {scores.Length}");
        Console.WriteLine($"Total: {Sum(scores)}");
        Console.WriteLine($"Average: {Sum(scores) / (double)scores.Length:F2}");

        // LINQ does the same in one line:
        Console.WriteLine($"Average (LINQ): {scores.Average():F2}");

        if (args.Length > 0) Console.WriteLine("You passed: " + string.Join(" ", args));
    }
}
