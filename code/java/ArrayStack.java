import java.util.Arrays;
import java.util.EmptyStackException;

/** A stack backed by a growable array. The top is the end of the array. */
public class ArrayStack<T> {
    private Object[] data = new Object[8];
    private int size;

    public void push(T value) {                         // O(1) amortized
        if (size == data.length) data = Arrays.copyOf(data, size * 2);
        data[size++] = value;
    }

    @SuppressWarnings("unchecked")
    public T pop() {                                    // O(1)
        if (isEmpty()) throw new EmptyStackException();
        T value = (T) data[--size];
        data[size] = null;
        return value;
    }

    @SuppressWarnings("unchecked")
    public T peek() {
        if (isEmpty()) throw new EmptyStackException();
        return (T) data[size - 1];
    }

    public boolean isEmpty() { return size == 0; }
    public int size() { return size; }

    // Classic use: check that brackets are balanced, e.g. "{[()()]}"
    static boolean isBalanced(String text) {
        ArrayStack<Character> stack = new ArrayStack<>();
        for (char c : text.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') stack.push(c);
            else if (c == ')' || c == ']' || c == '}') {
                if (stack.isEmpty()) return false;
                char open = stack.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
            }
        }
        return stack.isEmpty();
    }

    // Another classic: reverse a string with a stack
    static String reverse(String s) {
        ArrayStack<Character> stack = new ArrayStack<>();
        for (char c : s.toCharArray()) stack.push(c);
        StringBuilder sb = new StringBuilder();
        while (!stack.isEmpty()) sb.append(stack.pop());
        return sb.toString();
    }

    public static void main(String[] args) {
        ArrayStack<Integer> s = new ArrayStack<>();
        s.push(4); s.push(9); s.push(2);
        System.out.println("peek = " + s.peek() + ", size = " + s.size());
        System.out.println("pop = " + s.pop() + ", pop = " + s.pop());
        for (String t : new String[]{"{[()()]}", "([)]", "((("})
            System.out.println(t + " balanced? " + isBalanced(t));
        System.out.println("reverse(\"stack\") = " + reverse("stack"));
    }
}
