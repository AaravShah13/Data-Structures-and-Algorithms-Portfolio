import java.util.Arrays;
import java.util.Comparator;

/** Sorting text: compareTo, ignoring case, and sorting by a custom rule. */
public class SortingStrings {

    // Insertion sort that takes a Comparator, so callers choose the ordering.
    static void sort(String[] arr, Comparator<String> cmp) {
        for (int i = 1; i < arr.length; i++) {
            String key = arr[i];
            int j = i - 1;
            while (j >= 0 && cmp.compare(arr[j], key) > 0) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
    }

    public static void main(String[] args) {
        System.out.println("\"apple\".compareTo(\"banana\") = " + "apple".compareTo("banana"));  // negative
        System.out.println("\"car\".compareTo(\"card\")     = " + "car".compareTo("card"));       // shorter first
        System.out.println("\"Zebra\".compareTo(\"apple\")  = " + "Zebra".compareTo("apple"));    // 'Z'(90) < 'a'(97)

        String[] words = {"pear", "Apple", "banana", "apple", "Cherry"};

        String[] a = words.clone();
        sort(a, Comparator.naturalOrder());                    // by character codes
        System.out.println("Natural (case-sensitive): " + Arrays.toString(a));

        String[] b = words.clone();
        sort(b, String.CASE_INSENSITIVE_ORDER);                // ignore case
        System.out.println("Ignoring case:            " + Arrays.toString(b));

        String[] c = words.clone();
        sort(c, Comparator.comparingInt(String::length)        // by length, then alphabetically
                          .thenComparing(String.CASE_INSENSITIVE_ORDER));
        System.out.println("By length, then A-Z:      " + Arrays.toString(c));
    }
}
