import java.util.Arrays;
import java.util.Iterator;

/** A growable array, like ArrayList: O(1) indexing, amortized O(1) add, doubles when full. */
public class DynamicArray<T> implements Iterable<T> {
    private Object[] data = new Object[4];
    private int size = 0;

    public int size() { return size; }
    public int capacity() { return data.length; }

    @SuppressWarnings("unchecked")
    public T get(int index) {
        checkIndex(index, size);
        return (T) data[index];                       // O(1): direct address calculation
    }

    public void set(int index, T value) {
        checkIndex(index, size);
        data[index] = value;
    }

    public void add(T value) { insert(size, value); }   // add at end

    public void insert(int index, T value) {
        checkIndex(index, size + 1);
        if (size == data.length) grow();
        // shift items right to open a gap: O(n - index)
        System.arraycopy(data, index, data, index + 1, size - index);
        data[index] = value;
        size++;
    }

    @SuppressWarnings("unchecked")
    public T removeAt(int index) {
        checkIndex(index, size);
        T removed = (T) data[index];
        // shift items left to close the gap
        System.arraycopy(data, index + 1, data, index, size - index - 1);
        data[--size] = null;                          // let the garbage collector reclaim it
        return removed;
    }

    public int indexOf(T value) {
        for (int i = 0; i < size; i++) if (data[i].equals(value)) return i;
        return -1;
    }

    private void grow() {
        data = Arrays.copyOf(data, data.length * 2);   // the occasional O(n) copy
    }

    private static void checkIndex(int index, int limit) {
        if (index < 0 || index >= limit) throw new IndexOutOfBoundsException("Index " + index);
    }

    @Override
    public Iterator<T> iterator() {
        return new Iterator<>() {
            int i = 0;
            public boolean hasNext() { return i < size; }
            @SuppressWarnings("unchecked") public T next() { return (T) data[i++]; }
        };
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < size; i++) sb.append(i > 0 ? ", " : "").append(data[i]);
        return sb.append("]").toString();
    }

    public static void main(String[] args) {
        DynamicArray<Integer> arr = new DynamicArray<>();
        for (int i = 1; i <= 5; i++) {
            arr.add(i * 10);
            System.out.println("add " + (i * 10) + " -> " + arr + "  size=" + arr.size() + " capacity=" + arr.capacity());
        }
        arr.insert(1, 15);
        System.out.println("insert 15 at 1 -> " + arr);
        System.out.println("removeAt(0) = " + arr.removeAt(0) + " -> " + arr);
        System.out.println("get(2) = " + arr.get(2) + ", indexOf(40) = " + arr.indexOf(40));
        int total = 0;
        for (int x : arr) total += x;                  // works in for-each thanks to Iterable
        System.out.println("sum = " + total);
    }
}
