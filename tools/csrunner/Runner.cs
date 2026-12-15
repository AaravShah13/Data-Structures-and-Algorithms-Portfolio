// Test runner: finds every lesson's Program.Main and runs it, reporting failures.
using System;
using System.IO;
using System.Linq;
using System.Reflection;

public static class Runner
{
    public static int Main(string[] args)
    {
        var mains = Assembly.GetExecutingAssembly().GetTypes()
            .Where(t => t.Name == "Program" && t.Namespace != null)
            .Select(t => t.GetMethod("Main", BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic))
            .Where(m => m != null)
            .Where(m => args.Length == 0 || args.Contains(m!.DeclaringType!.Namespace!.Split('.').Last()))
            .OrderBy(m => m!.DeclaringType!.Namespace).ToList();
        int failed = 0;
        foreach (var m in mains)
        {
            var name = m!.DeclaringType!.Namespace!.Split('.').Last();
            var outW = new StringWriter(); var orig = Console.Out; Console.SetOut(outW);
            try { m.Invoke(null, m.GetParameters().Length == 1 ? new object[] { new string[0] } : null); Console.SetOut(orig); Console.WriteLine($"PASS {name}"); if (args.Length > 0) Console.WriteLine(outW); }
            catch (Exception e) { Console.SetOut(orig); failed++; Console.WriteLine($"FAIL {name}: {(e.InnerException ?? e).GetType().Name}: {(e.InnerException ?? e).Message}"); }
        }
        Console.WriteLine($"{mains.Count - failed}/{mains.Count} C# programs ran OK");
        return failed;
    }
}
