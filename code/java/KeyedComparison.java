import java.util.*;

/** Sorting objects by a key: Comparable for the natural order, Comparator for any other order. */
public class KeyedComparison {

    record Student(String name, int grade, double gpa) implements Comparable<Student> {
        @Override public int compareTo(Student other) { return name.compareTo(other.name); }   // natural order: by name
    }

    /** A generic insertion sort that takes the comparison as a parameter. */
    static <T> void sort(List<T> list, Comparator<? super T> cmp) {
        for (int i = 1; i < list.size(); i++) {
            T key = list.get(i);
            int j = i - 1;
            while (j >= 0 && cmp.compare(list.get(j), key) > 0) { list.set(j + 1, list.get(j)); j--; }
            list.set(j + 1, key);
        }
    }

    /** Sort by a key extracted from each item: e.g. byKey(list, Student::gpa). */
    static <T, K extends Comparable<K>> void sortByKey(List<T> list, java.util.function.Function<T, K> key) {
        sort(list, (a, b) -> key.apply(a).compareTo(key.apply(b)));
    }

    public static void main(String[] args) {
        List<Student> s = new ArrayList<>(List.of(
            new Student("Maya", 11, 3.9), new Student("Leo", 10, 3.4), new Student("Ivy", 11, 3.4),
            new Student("Omar", 12, 3.7), new Student("Ben", 10, 3.9)));

        sort(s, Comparator.naturalOrder());
        System.out.println("by name (Comparable):  " + names(s));

        sortByKey(s, Student::gpa);
        System.out.println("by GPA (key function): " + names(s));

        // Multi-key: grade ascending, then GPA descending, then name
        Comparator<Student> multi = Comparator.comparingInt(Student::grade)
            .thenComparing(Comparator.comparingDouble(Student::gpa).reversed())
            .thenComparing(Student::name);
        sort(s, multi);
        for (Student st : s) System.out.println("  grade " + st.grade() + "  gpa " + st.gpa() + "  " + st.name());

        // Stability: an earlier sort by name survives inside ties of a later stable sort by grade
        s.sort(Comparator.comparing(Student::name));
        s.sort(Comparator.comparingInt(Student::grade));        // List.sort is stable
        System.out.println("stable: by grade, ties still by name: " + names(s));
    }

    static List<String> names(List<Student> s) { return s.stream().map(Student::name).toList(); }
}
