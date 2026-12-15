import java.util.Random;

/** A skip list: a sorted linked list with random "express lanes" for O(log n) average search. */
public class SkipList {
    private static final int MAX_LEVEL = 16;

    private static class Node {
        final int value;
        final Node[] next;                         // next[i] = the next node on level i
        Node(int value, int levels) { this.value = value; this.next = new Node[levels]; }
    }

    private final Node head = new Node(Integer.MIN_VALUE, MAX_LEVEL);
    private int levels = 1;                        // how many levels are in use
    private int size;
    private final Random random = new Random(42);

    // Flip coins: each extra level has a 50% chance
    private int randomLevel() {
        int lvl = 1;
        while (lvl < MAX_LEVEL && random.nextBoolean()) lvl++;
        return lvl;
    }

    public boolean contains(int value) {
        Node n = head;
        for (int i = levels - 1; i >= 0; i--) {                  // start at the top level
            while (n.next[i] != null && n.next[i].value < value) n = n.next[i];   // move right
        }                                                        // ...then drop down
        n = n.next[0];
        return n != null && n.value == value;
    }

    public boolean insert(int value) {
        Node[] update = new Node[MAX_LEVEL];       // last node visited on each level
        Node n = head;
        for (int i = levels - 1; i >= 0; i--) {
            while (n.next[i] != null && n.next[i].value < value) n = n.next[i];
            update[i] = n;
        }
        if (n.next[0] != null && n.next[0].value == value) return false;   // no duplicates

        int lvl = randomLevel();
        if (lvl > levels) {
            for (int i = levels; i < lvl; i++) update[i] = head;
            levels = lvl;
        }
        Node node = new Node(value, lvl);
        for (int i = 0; i < lvl; i++) {            // splice into each of its levels
            node.next[i] = update[i].next[i];
            update[i].next[i] = node;
        }
        size++;
        return true;
    }

    public boolean remove(int value) {
        Node[] update = new Node[MAX_LEVEL];
        Node n = head;
        for (int i = levels - 1; i >= 0; i--) {
            while (n.next[i] != null && n.next[i].value < value) n = n.next[i];
            update[i] = n;
        }
        Node target = n.next[0];
        if (target == null || target.value != value) return false;
        for (int i = 0; i < target.next.length; i++) update[i].next[i] = target.next[i];
        while (levels > 1 && head.next[levels - 1] == null) levels--;
        size--;
        return true;
    }

    public void print() {
        for (int i = levels - 1; i >= 0; i--) {
            StringBuilder sb = new StringBuilder("L" + (i + 1) + ": H");
            for (Node n = head.next[i]; n != null; n = n.next[i]) sb.append(" -> ").append(n.value);
            System.out.println(sb);
        }
    }

    public static void main(String[] args) {
        SkipList s = new SkipList();
        for (int x : new int[]{3, 7, 12, 19, 25, 31, 40, 46}) s.insert(x);
        s.print();
        System.out.println("contains 19? " + s.contains(19) + ", contains 20? " + s.contains(20));
        s.remove(19);
        System.out.println("after removing 19:");
        s.print();

        SkipList big = new SkipList();
        for (int i = 0; i < 100_000; i++) big.insert(i * 3);
        System.out.println("100,000 items: contains(150000)? " + big.contains(150_000) + ", levels used: " + big.levels);
    }
}
