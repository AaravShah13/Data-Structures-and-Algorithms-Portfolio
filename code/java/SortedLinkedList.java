import java.util.NoSuchElementException;

/** A doubly linked list that keeps its items in sorted order. */
public class SortedLinkedList<T extends Comparable<T>> {

    private class Node {
        T value;
        Node prev, next;
        Node(T value) { this.value = value; }
    }

    private Node head, tail;
    private int size;

    public int size() { return size; }

    public void add(T value) {                         // O(n): walk to the first bigger item
        Node node = new Node(value);
        Node cur = head;
        while (cur != null && cur.value.compareTo(value) <= 0) cur = cur.next;   // <= keeps it stable

        if (cur == null) {                             // goes at the end
            node.prev = tail;
            if (tail != null) tail.next = node; else head = node;
            tail = node;
        } else {                                       // goes right before cur
            node.next = cur;
            node.prev = cur.prev;
            if (cur.prev != null) cur.prev.next = node; else head = node;
            cur.prev = node;
        }
        size++;
    }

    public boolean contains(T value) {                 // can stop early once past the value
        for (Node n = head; n != null; n = n.next) {
            int c = n.value.compareTo(value);
            if (c == 0) return true;
            if (c > 0) return false;
        }
        return false;
    }

    public boolean remove(T value) {
        for (Node n = head; n != null && n.value.compareTo(value) <= 0; n = n.next) {
            if (n.value.compareTo(value) == 0) { unlink(n); return true; }
        }
        return false;
    }

    public T min() { if (head == null) throw new NoSuchElementException(); return head.value; }   // O(1)
    public T max() { if (tail == null) throw new NoSuchElementException(); return tail.value; }   // O(1)
    public T removeMin() { T v = min(); unlink(head); return v; }
    public T removeMax() { T v = max(); unlink(tail); return v; }

    private void unlink(Node n) {
        if (n.prev != null) n.prev.next = n.next; else head = n.next;
        if (n.next != null) n.next.prev = n.prev; else tail = n.prev;
        size--;
    }

    @Override public String toString() {
        StringBuilder sb = new StringBuilder("[");
        for (Node n = head; n != null; n = n.next) sb.append(n.value).append(n.next != null ? ", " : "");
        return sb.append("]").toString();
    }

    public static void main(String[] args) {
        SortedLinkedList<Integer> list = new SortedLinkedList<>();
        for (int x : new int[]{20, 3, 12, 8, 15, 1}) {
            list.add(x);
            System.out.println("add " + x + " -> " + list);
        }
        System.out.println("min = " + list.min() + ", max = " + list.max());
        System.out.println("contains 9? " + list.contains(9) + " (stopped early at 12)");
        System.out.println("removeMin = " + list.removeMin() + ", removeMax = " + list.removeMax() + " -> " + list);
    }
}
