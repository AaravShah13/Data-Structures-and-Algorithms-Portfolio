import java.util.*;
import java.util.stream.StreamSupport;

/** Implement Iterable<T> and your own data structure works in a for-each loop. */
public class IterableDemo {

    /** A tiny singly linked list that hands out iterators. */
    static class Chain<T> implements Iterable<T> {
        private static class Node<T> {
            final T value;
            Node<T> next;
            Node(T value) { this.value = value; }
        }
        private Node<T> head, tail;

        void add(T v) {
            Node<T> n = new Node<>(v);
            if (head == null) head = tail = n;
            else { tail.next = n; tail = n; }
        }

        @Override public Iterator<T> iterator() {
            return new Iterator<>() {
                private Node<T> cur = head;                    // the iterator remembers where it is
                public boolean hasNext() { return cur != null; }
                public T next() {
                    if (cur == null) throw new NoSuchElementException();
                    T v = cur.value;
                    cur = cur.next;
                    return v;
                }
            };
        }
    }

    /** An Iterable that never stores its items: it computes them on demand. */
    static Iterable<Integer> range(int start, int end, int step) {
        return () -> new Iterator<>() {
            int next = start;
            public boolean hasNext() { return next < end; }
            public Integer next() { int v = next; next += step; return v; }
        };
    }

    public static void main(String[] args) {
        Chain<String> c = new Chain<>();
        c.add("red"); c.add("green"); c.add("blue");
        for (String s : c) System.out.print(s + " ");        // for-each calls iterator(), hasNext(), next()
        System.out.println();

        Iterator<String> it = c.iterator();                   // what the loop does under the hood
        while (it.hasNext()) System.out.print(it.next().toUpperCase() + " ");
        System.out.println();

        for (int x : range(0, 20, 5)) System.out.print(x + " ");
        System.out.println();

        // Iterable also unlocks streams
        long longNames = StreamSupport.stream(c.spliterator(), false).filter(s -> s.length() > 3).count();
        System.out.println("colors longer than 3 letters: " + longNames);
    }
}
