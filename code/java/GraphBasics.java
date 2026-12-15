import java.util.*;

/** Two ways to store a graph: an adjacency matrix and an adjacency list. */
public class GraphBasics {

    /** Adjacency matrix: matrix[u][v] is true when there is an edge u-v. O(V^2) memory, O(1) edge check. */
    static class MatrixGraph {
        private final boolean[][] matrix;
        MatrixGraph(int vertices) { matrix = new boolean[vertices][vertices]; }

        void addEdge(int u, int v) { matrix[u][v] = true; matrix[v][u] = true; }   // undirected: both ways
        boolean hasEdge(int u, int v) { return matrix[u][v]; }

        List<Integer> neighbors(int u) {                       // O(V): must scan the whole row
            List<Integer> out = new ArrayList<>();
            for (int v = 0; v < matrix.length; v++) if (matrix[u][v]) out.add(v);
            return out;
        }
    }

    /** Adjacency list: each vertex keeps a list of its neighbors. O(V + E) memory. */
    static class ListGraph<T> {
        private final Map<T, List<T>> adj = new LinkedHashMap<>();
        private final boolean directed;
        ListGraph(boolean directed) { this.directed = directed; }

        void addVertex(T v) { adj.putIfAbsent(v, new ArrayList<>()); }

        void addEdge(T u, T v) {
            addVertex(u); addVertex(v);
            adj.get(u).add(v);
            if (!directed) adj.get(v).add(u);
        }

        List<T> neighbors(T v) { return adj.getOrDefault(v, List.of()); }
        int degree(T v) { return neighbors(v).size(); }        // out-degree if directed
        int vertexCount() { return adj.size(); }

        int edgeCount() {
            int sum = 0;
            for (List<T> list : adj.values()) sum += list.size();
            return directed ? sum : sum / 2;                   // undirected edges are stored twice
        }

        int inDegree(T v) {
            int count = 0;
            for (List<T> list : adj.values()) for (T w : list) if (w.equals(v)) count++;
            return count;
        }

        @Override public String toString() {
            StringBuilder sb = new StringBuilder();
            adj.forEach((v, list) -> sb.append("  ").append(v).append(" -> ").append(list).append('\n'));
            return sb.toString();
        }
    }

    public static void main(String[] args) {
        MatrixGraph m = new MatrixGraph(5);
        m.addEdge(0, 1); m.addEdge(0, 4); m.addEdge(1, 2); m.addEdge(1, 3); m.addEdge(3, 4);
        System.out.println("Matrix graph: edge 1-3? " + m.hasEdge(1, 3) + ", edge 2-4? " + m.hasEdge(2, 4));
        System.out.println("neighbors of 1: " + m.neighbors(1));

        ListGraph<String> friends = new ListGraph<>(false);
        friends.addEdge("Ana", "Ben"); friends.addEdge("Ana", "Cy"); friends.addEdge("Ben", "Dee"); friends.addEdge("Cy", "Dee");
        friends.addVertex("Eli");                              // an isolated vertex
        System.out.print("Undirected (friends):\n" + friends);
        System.out.println("V = " + friends.vertexCount() + ", E = " + friends.edgeCount() + ", degree(Ana) = " + friends.degree("Ana"));

        ListGraph<String> courses = new ListGraph<>(true);
        courses.addEdge("Intro", "DataStructures"); courses.addEdge("Intro", "Web"); courses.addEdge("DataStructures", "Algorithms");
        System.out.print("Directed (prerequisites):\n" + courses);
        System.out.println("out-degree(Intro) = " + courses.degree("Intro") + ", in-degree(Algorithms) = " + courses.inDegree("Algorithms"));
    }
}
