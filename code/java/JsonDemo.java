import java.util.*;

/** JSON without a library: a recursive writer and a small recursive-descent parser.
 *  Objects map to Map, arrays to List, and the rest to String, Double, Boolean or null. */
public class JsonDemo {

    // ---------- writing: walk the value like a tree ----------
    static String write(Object v) {
        if (v == null) return "null";
        if (v instanceof String s) return quote(s);
        if (v instanceof Number || v instanceof Boolean) return v.toString();
        if (v instanceof Map<?, ?> m) {
            StringJoiner j = new StringJoiner(",", "{", "}");
            m.forEach((k, val) -> j.add(quote(k.toString()) + ":" + write(val)));   // recurse into values
            return j.toString();
        }
        if (v instanceof Collection<?> c) {
            StringJoiner j = new StringJoiner(",", "[", "]");
            for (Object item : c) j.add(write(item));
            return j.toString();
        }
        throw new IllegalArgumentException("can't write " + v.getClass());
    }

    static String quote(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                default -> sb.append(c);
            }
        }
        return sb.append('"').toString();
    }

    // ---------- reading: one method per kind of value ----------
    static class Parser {
        private final String s;
        private int i;
        Parser(String s) { this.s = s; }

        Object parse() { Object v = value(); skip(); if (i != s.length()) throw error("extra text"); return v; }

        private Object value() {
            skip();
            char c = s.charAt(i);
            if (c == '{') return object();
            if (c == '[') return array();
            if (c == '"') return string();
            if (s.startsWith("true", i)) { i += 4; return true; }
            if (s.startsWith("false", i)) { i += 5; return false; }
            if (s.startsWith("null", i)) { i += 4; return null; }
            return number();
        }

        private Map<String, Object> object() {
            Map<String, Object> m = new LinkedHashMap<>();
            expect('{'); skip();
            if (peek() == '}') { i++; return m; }
            do { skip(); String k = string(); skip(); expect(':'); m.put(k, value()); skip(); } while (tryConsume(','));
            expect('}');
            return m;
        }

        private List<Object> array() {
            List<Object> list = new ArrayList<>();
            expect('['); skip();
            if (peek() == ']') { i++; return list; }
            do { list.add(value()); skip(); } while (tryConsume(','));
            expect(']');
            return list;
        }

        private String string() {
            expect('"');
            StringBuilder sb = new StringBuilder();
            while (s.charAt(i) != '"') {
                char c = s.charAt(i++);
                if (c == '\\') { char e = s.charAt(i++); sb.append(e == 'n' ? '\n' : e); } else sb.append(c);
            }
            i++;
            return sb.toString();
        }

        private Double number() {
            int start = i;
            while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
            if (start == i) throw error("unexpected character");
            return Double.parseDouble(s.substring(start, i));
        }

        private void skip() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }
        private char peek() { return s.charAt(i); }
        private boolean tryConsume(char c) { if (i < s.length() && s.charAt(i) == c) { i++; return true; } return false; }
        private void expect(char c) { if (!tryConsume(c)) throw error("expected '" + c + "'"); }
        private RuntimeException error(String msg) { return new IllegalArgumentException(msg + " at position " + i); }
    }

    public static void main(String[] args) {
        Map<String, Object> student = new LinkedHashMap<>();
        student.put("name", "Ava \"Ace\" Lee");
        student.put("age", 17);
        student.put("tags", List.of("robotics", "math"));
        student.put("active", true);
        student.put("mentor", null);
        student.put("scores", Map.of("dsa", 98));

        String json = write(student);
        System.out.println("serialized:   " + json);

        @SuppressWarnings("unchecked")
        Map<String, Object> back = (Map<String, Object>) new Parser(json).parse();
        System.out.println("deserialized: name=" + back.get("name") + ", tags=" + back.get("tags") + ", scores=" + back.get("scores"));

        try { new Parser("{\"a\": [1, 2,}").parse(); }
        catch (IllegalArgumentException e) { System.out.println("bad JSON: " + e.getMessage()); }
    }
}
