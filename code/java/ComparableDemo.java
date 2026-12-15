import java.util.*;

/** Give a class a natural order by implementing Comparable<T>. */
public class ComparableDemo {

    static final class Version implements Comparable<Version> {
        final int major, minor, patch;
        Version(String s) {
            String[] p = s.split("\\.");
            major = Integer.parseInt(p[0]); minor = Integer.parseInt(p[1]); patch = Integer.parseInt(p[2]);
        }

        // negative: this comes first; 0: equal; positive: this comes after
        @Override public int compareTo(Version o) {
            int c = Integer.compare(major, o.major);          // not major - o.major: that can overflow
            if (c != 0) return c;
            c = Integer.compare(minor, o.minor);
            return c != 0 ? c : Integer.compare(patch, o.patch);
        }

        @Override public boolean equals(Object o) { return o instanceof Version v && compareTo(v) == 0; }   // agrees with compareTo
        @Override public int hashCode() { return Objects.hash(major, minor, patch); }
        @Override public String toString() { return major + "." + minor + "." + patch; }
    }

    // Generic code can rely on the natural order through a bound
    static <T extends Comparable<T>> T max(List<T> items) {
        T best = items.get(0);
        for (T x : items) if (x.compareTo(best) > 0) best = x;
        return best;
    }

    public static void main(String[] args) {
        List<Version> versions = new ArrayList<>();
        for (String s : new String[]{"1.10.0", "1.2.9", "2.0.0", "1.2.10", "0.9.1"}) versions.add(new Version(s));

        Collections.sort(versions);                           // uses compareTo
        System.out.println("sorted:  " + versions + "   (as strings, 1.10.0 would wrongly come before 1.2.9)");
        System.out.println("newest:  " + max(versions));
        System.out.println("TreeSet: " + new TreeSet<>(versions).descendingSet());

        System.out.println("overflow trap: (Integer.MIN_VALUE - 1) = " + (Integer.MIN_VALUE - 1) +
            " but Integer.compare(MIN_VALUE, 1) = " + Integer.compare(Integer.MIN_VALUE, 1));
    }
}
