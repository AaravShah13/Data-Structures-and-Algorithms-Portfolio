import java.util.Arrays;
import java.util.NoSuchElementException;

/** A binary min-heap stored in an array. Children of i are 2i+1 and 2i+2; parent is (i-1)/2. */
public class MinHeap {
    private int[] heap = new int[8];
    private int size;

    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }

    public int peek() {                                   // O(1): the root is the minimum
        if (size == 0) throw new NoSuchElementException("heap is empty");
        return heap[0];
    }

    public void insert(int value) {                       // O(log n)
        if (size == heap.length) heap = Arrays.copyOf(heap, size * 2);
        heap[size] = value;                               // add at the next free spot
        siftUp(size++);
    }

    public int removeMin() {                              // O(log n)
        int min = peek();
        heap[0] = heap[--size];                           // move the last item to the root
        siftDown(0);
        return min;
    }

    private void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (heap[parent] <= heap[i]) break;           // heap property holds
            swap(i, parent);
            i = parent;
        }
    }

    private void siftDown(int i) {
        while (true) {
            int left = 2 * i + 1, right = left + 1, smallest = i;
            if (left < size && heap[left] < heap[smallest]) smallest = left;
            if (right < size && heap[right] < heap[smallest]) smallest = right;
            if (smallest == i) return;
            swap(i, smallest);
            i = smallest;
        }
    }

    // Build a heap from any array in O(n): sift down every non-leaf, from the bottom up
    public static MinHeap heapify(int[] values) {
        MinHeap h = new MinHeap();
        h.heap = Arrays.copyOf(values, Math.max(8, values.length));
        h.size = values.length;
        for (int i = h.size / 2 - 1; i >= 0; i--) h.siftDown(i);
        return h;
    }

    // Heap sort: build a heap, then remove the min n times. O(n log n).
    public static int[] heapSort(int[] values) {
        MinHeap h = heapify(values);
        int[] out = new int[values.length];
        for (int i = 0; i < out.length; i++) out[i] = h.removeMin();
        return out;
    }

    private void swap(int i, int j) { int t = heap[i]; heap[i] = heap[j]; heap[j] = t; }

    @Override public String toString() { return Arrays.toString(Arrays.copyOf(heap, size)); }

    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        for (int x : new int[]{15, 4, 9, 7, 12, 10}) h.insert(x);
        System.out.println("heap array: " + h + ", min = " + h.peek());
        h.insert(3);
        System.out.println("insert 3:   " + h);
        System.out.println("removeMin() = " + h.removeMin() + " -> " + h);
        System.out.println("heapify:    " + heapify(new int[]{9, 5, 8, 1, 3, 7}));
        System.out.println("heap sort:  " + Arrays.toString(heapSort(new int[]{9, 5, 8, 1, 3, 7})));

        // Java's built-in priority queue is a binary heap too:
        java.util.PriorityQueue<String> pq = new java.util.PriorityQueue<>(java.util.List.of("pear", "apple", "fig"));
        System.out.println("PriorityQueue poll: " + pq.poll());
    }
}
