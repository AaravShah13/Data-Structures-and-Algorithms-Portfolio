import java.util.ArrayList;
import java.util.List;

/** Java naming and style conventions in one small, realistic class. */
public class CodingConvention {

    static final int MAX_STUDENTS = 30;          // constants: UPPER_SNAKE_CASE

    // Classes and records: PascalCase
    record Student(String name, double gpa) { }

    static class Roster {
        private final List<Student> students = new ArrayList<>();   // fields: camelCase, private

        /** Methods: camelCase verbs. Guard clauses first, then the main work. */
        public boolean addStudent(Student student) {
            if (student == null) throw new IllegalArgumentException("student cannot be null");
            if (students.size() >= MAX_STUDENTS) return false;       // early return
            students.add(student);
            return true;
        }

        public int getSize() { return students.size(); }              // getters: getX / isX

        public Student findTopStudent() {
            Student best = null;
            for (Student s : students) {                              // short loop names are fine
                if (best == null || s.gpa() > best.gpa()) best = s;
            }
            return best;
        }
    }

    public static void main(String[] args) {
        Roster roster = new Roster();                                 // local variables: camelCase
        roster.addStudent(new Student("Maya", 3.9));
        roster.addStudent(new Student("Leo", 3.4));
        System.out.println("Students: " + roster.getSize());
        System.out.println("Top student: " + roster.findTopStudent().name());
    }
}
