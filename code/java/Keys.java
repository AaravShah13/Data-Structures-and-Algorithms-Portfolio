import java.util.*;

/** What makes a good key: equals + hashCode together, and immutability. */
public class Keys {

    // BAD: no equals/hashCode, so two equal-looking points are different keys
    static class BadPoint {
        int x, y;
        BadPoint(int x, int y) { this.x = x; this.y = y; }
    }

    // GOOD (by hand): fields are final, equals and hashCode agree
    static final class Point {
        private final int x, y;
        Point(int x, int y) { this.x = x; this.y = y; }
        @Override public boolean equals(Object o) {
            return o instanceof Point p && p.x == x && p.y == y;
        }
        @Override public int hashCode() { return Objects.hash(x, y); }   // equal points -> equal hashes
        @Override public String toString() { return "(" + x + "," + y + ")"; }
    }

    // GOOD (easy): a record generates equals, hashCode and toString, and its fields are final
    record Cell(int row, int col) {}

    // A mutable key: changing it after insertion "loses" it inside the map
    static class MutableKey {
        int id;
        MutableKey(int id) { this.id = id; }
        @Override public boolean equals(Object o) { return o instanceof MutableKey m && m.id == id; }
        @Override public int hashCode() { return Integer.hashCode(id); }
    }

    public static void main(String[] args) {
        Map<BadPoint, String> bad = new HashMap<>();
        bad.put(new BadPoint(1, 2), "treasure");
        System.out.println("BadPoint lookup: " + bad.get(new BadPoint(1, 2)) + "   (compares memory addresses)");

        Map<Point, String> good = new HashMap<>();
        good.put(new Point(1, 2), "treasure");
        System.out.println("Point lookup:    " + good.get(new Point(1, 2)));

        Set<Cell> visited = new HashSet<>(List.of(new Cell(0, 0), new Cell(0, 1)));
        System.out.println("record key: visited (0,1)? " + visited.contains(new Cell(0, 1)));

        Map<MutableKey, String> map = new HashMap<>();
        MutableKey k = new MutableKey(7);
        map.put(k, "seven");
        k.id = 8;                                                  // DON'T do this
        System.out.println("after mutating the key: get(8) = " + map.get(new MutableKey(8)) +
                           ", get(7) = " + map.get(new MutableKey(7)) + ", but size = " + map.size());

        // Composite keys for sorting: compare field by field
        List<Cell> cells = new ArrayList<>(List.of(new Cell(2, 1), new Cell(0, 5), new Cell(2, 0), new Cell(0, 1)));
        cells.sort(Comparator.comparingInt(Cell::row).thenComparingInt(Cell::col));
        System.out.println("cells sorted by (row, col): " + cells);
    }
}
