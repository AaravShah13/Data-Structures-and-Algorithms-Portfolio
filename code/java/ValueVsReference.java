import java.util.*;

/** Primitives copy the value; objects copy the reference (the arrow), so two variables can share one object. */
public class ValueVsReference {

    static class Box { int value; Box(int v) { value = v; } public String toString() { return "Box(" + value + ")"; } }

    static void changePrimitive(int x) { x = 99; }                 // changes only the local copy
    static void changeField(Box b) { b.value = 99; }               // follows the arrow: caller sees it
    static void reassign(Box b) { b = new Box(42); }               // points the local arrow elsewhere: caller doesn't see it

    public static void main(String[] args) {
        int a = 5;
        int b = a;                                                 // copies the number
        b = 10;
        System.out.println("primitives: a = " + a + ", b = " + b);

        Box p = new Box(5);
        Box q = p;                                                 // copies the arrow, not the box
        q.value = 10;
        System.out.println("objects:    p = " + p + ", q = " + q + ", same object? " + (p == q));

        int n = 1; changePrimitive(n);
        Box box = new Box(1); changeField(box);
        Box box2 = new Box(1); reassign(box2);
        System.out.println("changePrimitive -> " + n + ", changeField -> " + box + ", reassign -> " + box2);

        // == compares arrows; equals compares contents
        String s1 = new String("hi"), s2 = new String("hi");
        System.out.println("s1 == s2: " + (s1 == s2) + ", s1.equals(s2): " + s1.equals(s2));

        // Arrays are objects too: copying the variable shares the array
        int[] arr = {1, 2, 3};
        int[] alias = arr;
        int[] copy = arr.clone();
        alias[0] = 100;
        System.out.println("arr = " + Arrays.toString(arr) + ", copy = " + Arrays.toString(copy));

        // The same object stored in two lists changes "in both"
        List<Box> listA = new ArrayList<>(), listB = new ArrayList<>();
        Box shared = new Box(7);
        listA.add(shared); listB.add(shared);
        listA.get(0).value = 8;
        System.out.println("listB sees the change: " + listB);
    }
}
