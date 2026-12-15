using System;
using System.Collections.Generic;
using System.Text.Json;

namespace Lessons.JsonDemo;

public record Student(string Name, int Age, List<string> Tags, bool Active, string? Mentor, Dictionary<string, int> Scores);

/// <summary>JSON with the built-in System.Text.Json: serialize objects to text and back.</summary>
public static class Program
{
    public static void Main()
    {
        var ava = new Student("Ava \"Ace\" Lee", 17, new() { "robotics", "math" }, true, null, new() { ["dsa"] = 98 });

        var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
        string json = JsonSerializer.Serialize(ava, options);
        Console.WriteLine($"serialized:   {json}");

        var back = JsonSerializer.Deserialize<Student>(json, options)!;
        Console.WriteLine($"deserialized: {back.Name}, tags = {string.Join("/", back.Tags)}, dsa = {back.Scores["dsa"]}");

        // Pretty-printing a whole data structure
        var roster = new List<Student> { ava, ava with { Name = "Ben", Age = 16, Tags = new() { "web" } } };
        string pretty = JsonSerializer.Serialize(roster, new JsonSerializerOptions(options) { WriteIndented = true });
        Console.WriteLine($"roster is {pretty.Split('\n').Length} lines when indented");

        // Reading JSON whose shape you don't know: walk the DOM like a tree
        using var doc = JsonDocument.Parse("""{"team": "Robotics", "members": [{"name": "Ava"}, {"name": "Ben"}]}""");
        foreach (var m in doc.RootElement.GetProperty("members").EnumerateArray())
            Console.WriteLine($"  member: {m.GetProperty("name").GetString()}");

        try { JsonDocument.Parse("""{"a": [1, 2,}"""); }
        catch (JsonException e) { Console.WriteLine($"bad JSON: {e.Message.Split('.')[0]}"); }
    }
}
