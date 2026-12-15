using System;
using System.Collections.Generic;
using System.Globalization;

namespace Lessons.ShuntingYard;

/// <summary>Convert infix ("3 + 4 * 2") to Reverse Polish Notation with the shunting-yard algorithm, then evaluate it.</summary>
public static class Rpn
{
    static int Precedence(string op) => op switch { "+" or "-" => 1, "*" or "/" => 2, "^" => 3, _ => 0 };
    static bool RightAssociative(string op) => op == "^";      // 2^3^2 = 2^(3^2)
    static bool IsNumber(string t) => char.IsDigit(t[0]) || t[0] == '.';

    public static List<string> Tokenize(string expr)
    {
        var tokens = new List<string>();
        for (int i = 0; i < expr.Length;)
        {
            char c = expr[i];
            if (char.IsWhiteSpace(c)) { i++; continue; }
            if (char.IsDigit(c) || c == '.')
            {
                int j = i;
                while (j < expr.Length && (char.IsDigit(expr[j]) || expr[j] == '.')) j++;
                tokens.Add(expr[i..j]);
                i = j;
            }
            else { tokens.Add(c.ToString()); i++; }
        }
        return tokens;
    }

    public static List<string> ToRpn(string expr)
    {
        var output = new List<string>();
        var ops = new Stack<string>();                          // the operator stack
        foreach (var t in Tokenize(expr))
        {
            if (IsNumber(t)) output.Add(t);                     // numbers go straight to the output
            else if (t == "(") ops.Push(t);
            else if (t == ")")
            {
                while (ops.Count > 0 && ops.Peek() != "(") output.Add(ops.Pop());
                if (ops.Count == 0) throw new ArgumentException("mismatched )");
                ops.Pop();                                      // discard the "("
            }
            else
            {
                // Pop operators that should happen first: higher precedence, or equal and left-associative
                while (ops.Count > 0 && ops.Peek() != "(" &&
                       (Precedence(ops.Peek()) > Precedence(t) ||
                        (Precedence(ops.Peek()) == Precedence(t) && !RightAssociative(t))))
                    output.Add(ops.Pop());
                ops.Push(t);
            }
        }
        while (ops.Count > 0)
        {
            var op = ops.Pop();
            if (op == "(") throw new ArgumentException("mismatched (");
            output.Add(op);
        }
        return output;
    }

    /// <summary>Evaluate RPN with a stack: numbers push; an operator pops two and pushes the result.</summary>
    public static double Evaluate(IEnumerable<string> rpn)
    {
        var stack = new Stack<double>();
        foreach (var t in rpn)
        {
            if (IsNumber(t)) { stack.Push(double.Parse(t, CultureInfo.InvariantCulture)); continue; }
            double b = stack.Pop(), a = stack.Pop();            // note the order: b was pushed last
            stack.Push(t switch { "+" => a + b, "-" => a - b, "*" => a * b, "/" => a / b, _ => Math.Pow(a, b) });
        }
        return stack.Pop();
    }
}

public static class Program
{
    public static void Main()
    {
        string[] exprs = { "3 + 4 * 2", "(3 + 4) * 2", "3 + 4 * 2 / (1 - 5) ^ 2 ^ 3", "10 - 4 - 3", "2 ^ 3 ^ 2" };
        foreach (var e in exprs)
        {
            var rpn = Rpn.ToRpn(e);
            Console.WriteLine($"{e,-30} => {string.Join(" ", rpn),-28} = {Rpn.Evaluate(rpn).ToString(CultureInfo.InvariantCulture)}");
        }
    }
}
