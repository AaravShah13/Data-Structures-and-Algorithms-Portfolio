import java.util.ArrayList;
import java.util.List;

/** Generics: one class or method that works for any type, checked by the compiler. */
public class Generics {

    // A generic class: T is a placeholder for whatever type the user picks.
    static class Box<T> {
        private T value;
        Box(T value) { this.value = value; }
        T get() { return value; }
        void set(T value) { this.value = value; }
    }

    // A generic pair with two type parameters
    record Pair<A, B>(A first, B second) { }

    // A bounded generic method: T must be Comparable so we can compare items.
    static <T extends Comparable<T>> T max(List<T> items) {
        if (items.isEmpty()) throw new IllegalArgumentException("empty list");
        T best = items.get(0);
        for (T item : items) if (item.compareTo(best) > 0) best = item;
        return best;
    }

    // Wildcards: "a list of some kind of Number" (read-only use)
    static double sum(List<? extends Number> nums) {
        double total = 0;
        for (Number n : nums) total += n.doubleValue();
        return total;
    }

    public static void main(String[] args) {
        Box<String> name = new Box<>("Ava");
        Box<Integer> age = new Box<>(17);       // Java needs Integer, not int (type erasure)
        // name.set(42);                        // compile error: that's the point of generics!
        System.out.println(name.get() + " is " + age.get());

        Pair<String, Double> score = new Pair<>("Leo", 93.5);
        System.out.println(score.first() + " scored " + score.second());

        System.out.println("max of numbers: " + max(List.of(4, 19, 7)));
        System.out.println("max of words:   " + max(List.of("pear", "apple", "zucchini")));
        System.out.println("sum: " + sum(new ArrayList<>(List.of(1, 2.5, 3L))));
    }
}
