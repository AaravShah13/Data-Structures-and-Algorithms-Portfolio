import java.util.NoSuchElementException;

/** A singly linked list with head and tail references. */
public class SinglyLinkedList<T> {

    private static class Node<T> {
        T value;
        Node<T> next;
        Node(T value) { this.value = value; }
    }

    private Node<T> head, tail;
    private int size;

    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }

    public void addFirst(T value) {                    // O(1)
        Node<T> node = new Node<>(value);
        node.next = head;
        head = node;
        if (tail == null) tail = node;
        size++;
    }

    public void addLast(T value) {                     // O(1) thanks to the tail reference
        Node<T> node = new Node<>(value);
        if (tail == null) head = tail = node;
        else { tail.next = node; tail = node; }
        size++;
    }

    public void insert(int index, T value) {          // O(n): walk to the node before index
        if (index < 0 || index > size) throw new IndexOutOfBoundsException();
        if (index == 0) { addFirst(value); return; }
        if (index == size) { addLast(value); return; }
        Node<T> prev = nodeAt(index - 1);
        Node<T> node = new Node<>(value);
        node.next = prev.next;                         // 1. new node points at the next one
        prev.next = node;                              // 2. previous node points at new node
        size++;
    }

    public T removeFirst() {
        if (head == null) throw new NoSuchElementException("empty list");
        T value = head.value;
        head = head.next;
        if (head == null) tail = null;
        size--;
        return value;
    }

    public boolean remove(T value) {                   // O(n)
        Node<T> prev = null, cur = head;
        while (cur != null && !cur.value.equals(value)) { prev = cur; cur = cur.next; }
        if (cur == null) return false;
        if (prev == null) head = cur.next; else prev.next = cur.next;   // unlink
        if (cur == tail) tail = prev;
        size--;
        return true;
    }

    public T get(int index) { return nodeAt(index).value; }

    public int indexOf(T value) {
        int i = 0;
        for (Node<T> n = head; n != null; n = n.next, i++) if (n.value.equals(value)) return i;
        return -1;
    }

    public void reverse() {                            // classic interview question
        Node<T> prev = null, cur = head;
        tail = head;
        while (cur != null) {
            Node<T> next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        head = prev;
    }

    private Node<T> nodeAt(int index) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException();
        Node<T> n = head;
        for (int i = 0; i < index; i++) n = n.next;
        return n;
    }

    @Override public String toString() {
        StringBuilder sb = new StringBuilder();
        for (Node<T> n = head; n != null; n = n.next) sb.append(n.value).append(" -> ");
        return sb.append("null").toString();
    }

    public static void main(String[] args) {
        SinglyLinkedList<Integer> list = new SinglyLinkedList<>();
        list.addLast(8); list.addLast(3); list.addLast(15);
        list.addFirst(1);
        System.out.println(list);
        list.insert(2, 99);
        System.out.println("insert 99 at 2: " + list);
        list.remove(3);
        System.out.println("remove 3:       " + list);
        System.out.println("get(1) = " + list.get(1) + ", indexOf(15) = " + list.indexOf(15));
        list.reverse();
        System.out.println("reversed:       " + list);
    }
}
