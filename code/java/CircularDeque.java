import java.util.Iterator;
import java.util.NoSuchElementException;

/** A double-ended queue on a circular array: O(1) add/remove at both ends. */
public class CircularDeque<T> implements Iterable<T> {
    private Object[] data = new Object[4];
    private int head;          // index of the first item
    private int size;

    private int index(int i) { return (head + i) % data.length; }   // wrap around

    public void addFirst(T value) {
        grow();
        head = (head - 1 + data.length) % data.length;               // step back, wrapping
        data[head] = value;
        size++;
    }

    public void addLast(T value) {
        grow();
        data[index(size)] = value;
        size++;
    }

    @SuppressWarnings("unchecked")
    public T removeFirst() {
        if (size == 0) throw new NoSuchElementException("deque is empty");
        T v = (T) data[head];
        data[head] = null;
        head = (head + 1) % data.length;
        size--;
        return v;
    }

    @SuppressWarnings("unchecked")
    public T removeLast() {
        if (size == 0) throw new NoSuchElementException("deque is empty");
        int last = index(size - 1);
        T v = (T) data[last];
        data[last] = null;
        size--;
        return v;
    }

    @SuppressWarnings("unchecked") public T peekFirst() { return size == 0 ? null : (T) data[head]; }
    @SuppressWarnings("unchecked") public T peekLast() { return size == 0 ? null : (T) data[index(size - 1)]; }
    public int size() { return size; }

    // When full, copy into a bigger array, unwrapping so the head lands at index 0
    private void grow() {
        if (size < data.length) return;
        Object[] bigger = new Object[data.length * 2];
        for (int i = 0; i < size; i++) bigger[i] = data[index(i)];
        data = bigger;
        head = 0;
    }

    @Override public Iterator<T> iterator() {
        return new Iterator<>() {
            int i = 0;
            public boolean hasNext() { return i < size; }
            @SuppressWarnings("unchecked") public T next() { return (T) data[index(i++)]; }
        };
    }

    @Override public String toString() {
        StringBuilder sb = new StringBuilder("[");
        for (T v : this) sb.append(sb.length() > 1 ? ", " : "").append(v);
        return sb + "]  (head=" + head + ", capacity=" + data.length + ")";
    }

    /** Classic deque use: sliding-window maximum in O(n). The deque holds indexes with decreasing values. */
    static int[] slidingMax(int[] a, int k) {
        int[] out = new int[a.length - k + 1];
        CircularDeque<Integer> dq = new CircularDeque<>();
        for (int i = 0; i < a.length; i++) {
            if (dq.size() > 0 && dq.peekFirst() <= i - k) dq.removeFirst();          // fell out of the window
            while (dq.size() > 0 && a[dq.peekLast()] <= a[i]) dq.removeLast();      // smaller ones can never win
            dq.addLast(i);
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
        }
        return out;
    }

    public static void main(String[] args) {
        CircularDeque<String> d = new CircularDeque<>();
        d.addLast("b"); d.addLast("c"); d.addFirst("a");
        System.out.println(d);
        d.addFirst("z"); d.addLast("d");                    // forces a resize
        System.out.println(d);
        System.out.println("removeFirst=" + d.removeFirst() + ", removeLast=" + d.removeLast() + " -> " + d);
        System.out.println("palindrome check \"racecar\": " + isPalindrome("racecar") + ", \"robot\": " + isPalindrome("robot"));
        System.out.println("sliding max (k=3) of [1,3,-1,-3,5,3,6,7]: " +
            java.util.Arrays.toString(slidingMax(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3)));
    }

    static boolean isPalindrome(String s) {
        CircularDeque<Character> d = new CircularDeque<>();
        for (char c : s.toCharArray()) d.addLast(c);
        while (d.size() > 1) if (!d.removeFirst().equals(d.removeLast())) return false;
        return true;
    }
}
