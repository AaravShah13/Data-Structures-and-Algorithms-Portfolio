import java.util.*;

/** One interface, two implementations: code written against IStack works with either. */
public class Interfaces {

    interface IStack<T> {
        void push(T item);
        T pop();
        T peek();
        int size();
        default boolean isEmpty() { return size() == 0; }     // a default method: has a body
    }

    /** Array-backed: fast and compact, occasional resize. */
    static class ArrayStack<T> implements IStack<T> {
        private Object[] data = new Object[4];
        private int size;
        public void push(T item) { if (size == data.length) data = Arrays.copyOf(data, size * 2); data[size++] = item; }
        @SuppressWarnings("unchecked") public T pop() { check(); T v = (T) data[--size]; data[size] = null; return v; }
        @SuppressWarnings("unchecked") public T peek() { check(); return (T) data[size - 1]; }
        public int size() { return size; }
        private void check() { if (size == 0) throw new NoSuchElementException("stack is empty"); }
    }

    /** Linked: no resizing, one node per item. */
    static class LinkedStack<T> implements IStack<T> {
        private record Node<T>(T value, Node<T> next) {}
        private Node<T> top;
        private int size;
        public void push(T item) { top = new Node<>(item, top); size++; }
        public T pop() { T v = peek(); top = top.next(); size--; return v; }
        public T peek() { if (top == null) throw new NoSuchElementException("stack is empty"); return top.value(); }
        public int size() { return size; }
    }

    // This method only knows about the interface, not which class it got
    static String reverse(String s, IStack<Character> stack) {
        for (char c : s.toCharArray()) stack.push(c);
        StringBuilder sb = new StringBuilder();
        while (!stack.isEmpty()) sb.append(stack.pop());
        return sb.toString();
    }

    // A class can implement several interfaces at once
    interface Shape { double area(); }
    interface Named { String name(); }
    record Circle(double r) implements Shape, Named {
        public double area() { return Math.PI * r * r; }
        public String name() { return "circle"; }
    }
    record Square(double side) implements Shape, Named {
        public double area() { return side * side; }
        public String name() { return "square"; }
    }

    public static void main(String[] args) {
        System.out.println("ArrayStack:  " + reverse("interfaces", new ArrayStack<>()));
        System.out.println("LinkedStack: " + reverse("interfaces", new LinkedStack<>()));

        List<Shape> shapes = List.of(new Circle(1), new Square(2), new Circle(0.5));
        for (Shape s : shapes) System.out.printf("%s area %.2f%n", ((Named) s).name(), s.area());

        // The same idea in the standard library: declare the interface, pick any implementation
        List<Integer> list = new LinkedList<>(List.of(3, 1, 2));
        Collections.sort(list);
        System.out.println("List (LinkedList behind it): " + list);
    }
}
