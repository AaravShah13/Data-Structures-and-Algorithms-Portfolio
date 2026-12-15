import java.util.*;

/** Bellman-Ford: shortest paths that allow negative edge weights, and detect negative cycles. O(V * E). */
public class BellmanFord {

    record Edge(int from, int to, int weight) {}

    /** Returns distances from source, or null if a negative cycle is reachable. */
    static long[] shortestPaths(int vertices, List<Edge> edges, int source, int[] previous) {
        long INF = Long.MAX_VALUE / 4;
        long[] dist = new long[vertices];
        Arrays.fill(dist, INF);
        Arrays.fill(previous, -1);
        dist[source] = 0;

        // A shortest path uses at most V-1 edges, so V-1 rounds of relaxing every edge is enough
        for (int round = 1; round < vertices; round++) {
            boolean changed = false;
            for (Edge e : edges) {
                if (dist[e.from()] != INF && dist[e.from()] + e.weight() < dist[e.to()]) {
                    dist[e.to()] = dist[e.from()] + e.weight();
                    previous[e.to()] = e.from();
                    changed = true;
                }
            }
            if (!changed) break;                         // early exit: nothing improved
        }

        // One more round: if anything still improves, there is a negative cycle
        for (Edge e : edges) {
            if (dist[e.from()] != INF && dist[e.from()] + e.weight() < dist[e.to()]) return null;
        }
        return dist;
    }

    public static void main(String[] args) {
        String[] names = {"S", "A", "B", "C", "D"};
        List<Edge> edges = new ArrayList<>(List.of(
            new Edge(0, 1, 6), new Edge(0, 2, 7), new Edge(1, 3, 5), new Edge(1, 4, -4),
            new Edge(2, 3, -3), new Edge(2, 4, 9), new Edge(3, 1, -2), new Edge(4, 3, 7)));

        int[] previous = new int[names.length];
        long[] dist = shortestPaths(names.length, edges, 0, previous);
        for (int v = 0; v < names.length; v++) {
            LinkedList<String> path = new LinkedList<>();
            for (int p = v; p != -1; p = previous[p]) path.addFirst(names[p]);
            System.out.println("S -> " + names[v] + ": " + dist[v] + "  via " + path);
        }

        edges.add(new Edge(4, 0, -5));                  // creates the cycle S -> A -> D -> S with total -3
        System.out.println("after adding D -> S (-5): " +
            (shortestPaths(names.length, edges, 0, previous) == null ? "negative cycle detected!" : "no cycle"));
    }
}
