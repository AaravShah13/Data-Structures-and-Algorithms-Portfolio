import java.util.Scanner;

/**
 * Your first program. Run it with:   java HelloDSA.java
 * Every lesson file looks like this: a class with a main method that runs a demo.
 */
public class HelloDSA {

    // A tiny helper method: methods keep code organized and reusable.
    static int sum(int[] numbers) {
        int total = 0;
        for (int x : numbers) total += x;
        return total;
    }

    public static void main(String[] args) {
        System.out.println("Hello, Data Structures!");

        int[] scores = {90, 85, 77, 100};
        System.out.println("Number of scores: " + scores.length);
        System.out.println("Total: " + sum(scores));
        System.out.printf("Average: %.2f%n", sum(scores) / (double) scores.length);

        // Reading input (only if the user typed something; demos never wait on you)
        if (args.length > 0) {
            System.out.println("You passed: " + String.join(" ", args));
        }
    }
}
