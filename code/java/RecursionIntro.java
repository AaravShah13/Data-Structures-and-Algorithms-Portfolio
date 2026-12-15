import java.util.HashMap;
import java.util.Map;

/** Recursion basics: base case + recursive case, and how memoization fixes slow recursion. */
public class RecursionIntro {

    static long factorial(int n) {
        if (n <= 1) return 1;                 // base case
        return n * factorial(n - 1);          // recursive case: a smaller problem
    }

    static int sumDigits(int n) {
        if (n < 10) return n;
        return n % 10 + sumDigits(n / 10);
    }

    static int calls = 0;
    static long fibSlow(int n) {              // O(2^n): recomputes the same values again and again
        calls++;
        if (n < 2) return n;
        return fibSlow(n - 1) + fibSlow(n - 2);
    }

    static Map<Integer, Long> memo = new HashMap<>();
    static long fibMemo(int n) {              // O(n): remember answers we've already found
        if (n < 2) return n;
        if (memo.containsKey(n)) return memo.get(n);
        long result = fibMemo(n - 1) + fibMemo(n - 2);
        memo.put(n, result);
        return result;
    }

    static boolean isPalindrome(String s) {   // compare the ends, then recurse on the middle
        if (s.length() <= 1) return true;
        return s.charAt(0) == s.charAt(s.length() - 1) && isPalindrome(s.substring(1, s.length() - 1));
    }

    static long power(long base, int exp) {   // fast exponentiation: O(log n) by halving
        if (exp == 0) return 1;
        long half = power(base, exp / 2);
        return exp % 2 == 0 ? half * half : half * half * base;
    }

    public static void main(String[] args) {
        System.out.println("factorial(10) = " + factorial(10));
        System.out.println("sumDigits(98765) = " + sumDigits(98765));
        System.out.println("fibSlow(25) = " + fibSlow(25) + " using " + calls + " calls");
        System.out.println("fibMemo(80) = " + fibMemo(80) + " using about 80 calls");
        System.out.println("isPalindrome(\"racecar\") = " + isPalindrome("racecar"));
        System.out.println("power(2, 40) = " + power(2, 40));
        try {
            infinite(1);
        } catch (StackOverflowError e) {
            System.out.println("No base case -> StackOverflowError!");
        }
    }

    static int infinite(int n) { return infinite(n + 1) + 1; }   // never reaches a base case
}
