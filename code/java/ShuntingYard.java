import java.util.*;

/** Convert infix ("3 + 4 * 2") to Reverse Polish Notation with the shunting-yard algorithm, then evaluate it. */
public class ShuntingYard {

    static int precedence(String op) {
        return switch (op) { case "+", "-" -> 1; case "*", "/" -> 2; case "^" -> 3; default -> 0; };
    }

    static boolean rightAssociative(String op) { return op.equals("^"); }   // 2^3^2 = 2^(3^2)

    static List<String> tokenize(String expr) {
        List<String> tokens = new ArrayList<>();
        for (int i = 0; i < expr.length(); ) {
            char c = expr.charAt(i);
            if (Character.isWhitespace(c)) { i++; continue; }
            if (Character.isDigit(c) || c == '.') {
                int j = i;
                while (j < expr.length() && (Character.isDigit(expr.charAt(j)) || expr.charAt(j) == '.')) j++;
                tokens.add(expr.substring(i, j));
                i = j;
            } else { tokens.add(String.valueOf(c)); i++; }
        }
        return tokens;
    }

    static List<String> toRpn(String expr) {
        List<String> output = new ArrayList<>();
        Deque<String> ops = new ArrayDeque<>();                // the operator stack
        for (String t : tokenize(expr)) {
            if (Character.isDigit(t.charAt(0)) || t.charAt(0) == '.') {
                output.add(t);                                 // numbers go straight to the output
            } else if (t.equals("(")) {
                ops.push(t);
            } else if (t.equals(")")) {
                while (!ops.isEmpty() && !ops.peek().equals("(")) output.add(ops.pop());
                if (ops.isEmpty()) throw new IllegalArgumentException("mismatched )");
                ops.pop();                                     // discard the "("
            } else {
                // Pop operators that should happen first: higher precedence, or equal and left-associative
                while (!ops.isEmpty() && !ops.peek().equals("(") &&
                       (precedence(ops.peek()) > precedence(t) ||
                        (precedence(ops.peek()) == precedence(t) && !rightAssociative(t)))) {
                    output.add(ops.pop());
                }
                ops.push(t);
            }
        }
        while (!ops.isEmpty()) {
            String op = ops.pop();
            if (op.equals("(")) throw new IllegalArgumentException("mismatched (");
            output.add(op);
        }
        return output;
    }

    /** Evaluate RPN with a stack: numbers push; an operator pops two and pushes the result. */
    static double evalRpn(List<String> rpn) {
        Deque<Double> stack = new ArrayDeque<>();
        for (String t : rpn) {
            if (precedence(t) == 0) { stack.push(Double.parseDouble(t)); continue; }
            double b = stack.pop(), a = stack.pop();           // note the order: b was pushed last
            stack.push(switch (t) {
                case "+" -> a + b; case "-" -> a - b; case "*" -> a * b; case "/" -> a / b;
                default -> Math.pow(a, b);
            });
        }
        return stack.pop();
    }

    public static void main(String[] args) {
        String[] exprs = {"3 + 4 * 2", "(3 + 4) * 2", "3 + 4 * 2 / (1 - 5) ^ 2 ^ 3", "10 - 4 - 3", "2 ^ 3 ^ 2"};
        for (String e : exprs) {
            List<String> rpn = toRpn(e);
            System.out.printf("%-30s => %-28s = %s%n", e, String.join(" ", rpn), evalRpn(rpn));
        }
    }
}
