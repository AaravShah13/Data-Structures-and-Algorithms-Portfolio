using System;
using System.Collections.Generic;

namespace Lessons.CodingConvention;

/// <summary>C# naming and style conventions in one small, realistic class.</summary>
public record Student(string Name, double Gpa);     // types and public members: PascalCase

public class Roster
{
    public const int MaxStudents = 30;               // constants: PascalCase in C#
    private readonly List<Student> _students = new(); // private fields: _camelCase

    public int Count => _students.Count;             // properties instead of getX()

    /// <summary>Methods: PascalCase verbs. Guard clauses first, then the main work.</summary>
    public bool AddStudent(Student student)
    {
        ArgumentNullException.ThrowIfNull(student);
        if (_students.Count >= MaxStudents) return false;   // early return
        _students.Add(student);
        return true;
    }

    public Student? FindTopStudent()
    {
        Student? best = null;
        foreach (var s in _students)                 // braces on their own line (Allman style)
        {
            if (best == null || s.Gpa > best.Gpa) best = s;
        }
        return best;
    }
}

public static class Program
{
    public static void Main()
    {
        var roster = new Roster();                   // locals: camelCase, 'var' when the type is obvious
        roster.AddStudent(new Student("Maya", 3.9));
        roster.AddStudent(new Student("Leo", 3.4));
        Console.WriteLine($"Students: {roster.Count}");
        Console.WriteLine($"Top student: {roster.FindTopStudent()?.Name}");
    }
}
