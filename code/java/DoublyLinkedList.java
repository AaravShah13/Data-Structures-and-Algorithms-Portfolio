import java.util.NoSuchElementException;

/**
 * A doubly linked list built on a circular sentinel node.
 * The sentinel is a dummy node: sentinel.next is the first item, sentinel.prev the last.
 * Because the list is circular, there are no null checks when linking and unlinking.
 */
public class DoublyLinkedList<T> {

    private static class Node<T> {
        T value;
        Node<T> prev, next;
        Node(T value) { this.value = value; }
    }

    private final Node<T> sentinel = new Node<>(null);
    private int size;

    public DoublyLinkedList() { sentinel.next = sentinel.prev = sentinel; }

    public int size() { return size; }

    // Insert a new node between two neighbours: 4 pointer changes, O(1)
    private void linkBetween(T value, Node<T> before, Node<T> after) {
        Node<T> node = new Node<>(value);
        node.prev = before;
        node.next = after;
        before.next = node;
        after.prev = node;
        size++;
    }

    private T unlink(Node<T> node) {                    // O(1) given the node
        node.prev.next = node.next;
        node.next.prev = node.prev;
        size--;
        return node.value;
    }

    public void addFirst(T v) { linkBetween(v, sentinel, sentinel.next); }
    public void addLast(T v)  { linkBetween(v, sentinel.prev, sentinel); }

    public T removeFirst() { checkNotEmpty(); return unlink(sentinel.next); }
    public T removeLast()  { checkNotEmpty(); return unlink(sentinel.prev); }   // O(1), unlike singly

    public boolean remove(T value) {
        for (Node<T> n = sentinel.next; n != sentinel; n = n.next)
            if (n.value.equals(value)) { unlink(n); return true; }
        return false;
    }

    public String forward() {
        StringBuilder sb = new StringBuilder("[");
        for (Node<T> n = sentinel.next; n != sentinel; n = n.next) sb.append(n.value).append(n.next != sentinel ? " <-> " : "");
        return sb.append("]").toString();
    }

    public String backward() {
        StringBuilder sb = new StringBuilder("[");
        for (Node<T> n = sentinel.prev; n != sentinel; n = n.prev) sb.append(n.value).append(n.prev != sentinel ? " <-> " : "");
        return sb.append("]").toString();
    }

    // Circular walk: keep going around, as in a turn-based game. Skips the sentinel.
    public String takeTurns(int turns) {
        StringBuilder sb = new StringBuilder();
        Node<T> n = sentinel.next;
        for (int i = 0; i < turns && size > 0; i++) {
            if (n == sentinel) n = n.next;
            sb.append(n.value).append(i < turns - 1 ? ", " : "");
            n = n.next;
        }
        return sb.toString();
    }

    private void checkNotEmpty() { if (size == 0) throw new NoSuchElementException("empty list"); }

    public static void main(String[] args) {
        DoublyLinkedList<String> list = new DoublyLinkedList<>();
        list.addLast("B"); list.addLast("C"); list.addFirst("A"); list.addLast("D");
        System.out.println("forward:  " + list.forward());
        System.out.println("backward: " + list.backward());
        System.out.println("removeLast() = " + list.removeLast() + " (O(1) with prev links)");
        list.remove("B");
        System.out.println("after removing B: " + list.forward());
        System.out.println("7 turns around the circle: " + list.takeTurns(7));
    }
}
