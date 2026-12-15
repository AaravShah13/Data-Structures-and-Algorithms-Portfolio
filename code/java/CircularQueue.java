import java.util.NoSuchElementException;

/** A FIFO queue on a circular array: both ends move forward and wrap around with % capacity. */
public class CircularQueue<T> {
    private Object[] data;
    private int front = 0;   // index of the first item
    private int size = 0;

    public CircularQueue(int capacity) { data = new Object[capacity]; }
    public CircularQueue() { this(4); }

    public void enqueue(T value) {                     // O(1) amortized
        if (size == data.length) grow();
        int rear = (front + size) % data.length;       // wraps to the start when it passes the end
        data[rear] = value;
        size++;
    }

    @SuppressWarnings("unchecked")
    public T dequeue() {                               // O(1): no shifting!
        if (size == 0) throw new NoSuchElementException("queue is empty");
        T value = (T) data[front];
        data[front] = null;
        front = (front + 1) % data.length;
        size--;
        return value;
    }

    @SuppressWarnings("unchecked")
    public T peek() {
        if (size == 0) throw new NoSuchElementException("queue is empty");
        return (T) data[front];
    }

    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }

    // Copy items into a bigger array, unwrapping them so front starts at 0 again
    private void grow() {
        Object[] bigger = new Object[data.length * 2];
        for (int i = 0; i < size; i++) bigger[i] = data[(front + i) % data.length];
        data = bigger;
        front = 0;
    }

    @Override public String toString() {
        StringBuilder sb = new StringBuilder("front [");
        for (int i = 0; i < size; i++) sb.append(i > 0 ? ", " : "").append(data[(front + i) % data.length]);
        return sb.append("] rear").toString();
    }

    public static void main(String[] args) {
        CircularQueue<String> q = new CircularQueue<>(4);
        q.enqueue("Ann"); q.enqueue("Ben"); q.enqueue("Cal");
        System.out.println(q);
        System.out.println("dequeue -> " + q.dequeue() + "; " + q);
        q.enqueue("Dee"); q.enqueue("Eli");          // wraps around the end of the array
        System.out.println("after wrap-around: " + q);
        q.enqueue("Fay");                             // full: grows to capacity 8
        System.out.println("after growing:     " + q);
        while (!q.isEmpty()) System.out.print(q.dequeue() + " ");
        System.out.println("(first in, first out)");
    }
}
