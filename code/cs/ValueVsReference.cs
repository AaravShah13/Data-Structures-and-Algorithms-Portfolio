using System;
using System.Collections.Generic;

namespace Lessons.ValueVsReference;

public class BoxClass { public int Value; public BoxClass(int v) => Value = v; public override string ToString() => $"BoxClass({Value})"; }
public struct BoxStruct { public int Value; public BoxStruct(int v) => Value = v; public override string ToString() => $"BoxStruct({Value})"; }

/// <summary>Structs copy the data; classes copy the reference, so two variables can share one object.</summary>
public static class Program
{
    static void ChangeField(BoxClass b) => b.Value = 99;           // follows the arrow: caller sees it
    static void ChangeStruct(BoxStruct b) => b.Value = 99;         // changes a copy: caller doesn't see it
    static void Reassign(BoxClass b) => b = new BoxClass(42);      // caller doesn't see it
    static void ReassignRef(ref BoxClass b) => b = new BoxClass(42);   // ref passes the variable itself
    static void Double(ref int x) => x *= 2;

    public static void Main()
    {
        var s1 = new BoxStruct(5);
        var s2 = s1;                                               // copies the whole struct
        s2.Value = 10;
        Console.WriteLine($"struct: s1 = {s1}, s2 = {s2}");

        var c1 = new BoxClass(5);
        var c2 = c1;                                               // copies the arrow, not the object
        c2.Value = 10;
        Console.WriteLine($"class:  c1 = {c1}, c2 = {c2}, same object? {ReferenceEquals(c1, c2)}");

        var a = new BoxClass(1); ChangeField(a);
        var b = new BoxStruct(1); ChangeStruct(b);
        var c = new BoxClass(1); Reassign(c);
        var d = new BoxClass(1); ReassignRef(ref d);
        int n = 21; Double(ref n);
        Console.WriteLine($"ChangeField -> {a}, ChangeStruct -> {b}, Reassign -> {c}, ReassignRef -> {d}, Double(ref 21) -> {n}");

        // Arrays are reference types even when they hold value types
        int[] arr = { 1, 2, 3 };
        int[] alias = arr;
        int[] copy = (int[])arr.Clone();
        alias[0] = 100;
        Console.WriteLine($"arr = [{string.Join(", ", arr)}], copy = [{string.Join(", ", copy)}]");

        // A struct inside a List: the indexer returns a copy, so you must replace the whole element
        var points = new List<BoxStruct> { new(1) };
        var tmp = points[0]; tmp.Value = 2; points[0] = tmp;
        Console.WriteLine($"list of structs after replace: {points[0]}");
    }
}
