import java.util.*;

/** A weighted, directed graph with Dijkstra's shortest paths and a topological sort. */
public class WeightedGraph {

    record Edge(String to, int weight) {}

    private final Map<String, List<Edge>> adj = new LinkedHashMap<>();

    void addEdge(String from, String to, int weight) {
        adj.computeIfAbsent(from, k -> new ArrayList<>()).add(new Edge(to, weight));
        adj.computeIfAbsent(to, k -> new ArrayList<>());
    }

    /** Dijkstra: always finalize the closest unfinished vertex. Needs non-negative weights. O((V+E) log V). */
    Map<String, Integer> dijkstra(String source, Map<String, String> previous) {
        Map<String, Integer> dist = new HashMap<>();
        for (String v : adj.keySet()) dist.put(v, Integer.MAX_VALUE);
        dist.put(source, 0);

        // Priority queue of (distance, vertex); stale entries are skipped instead of decreased
        PriorityQueue<Map.Entry<String, Integer>> pq = new PriorityQueue<>(Map.Entry.comparingByValue());
        pq.add(Map.entry(source, 0));
        Set<String> done = new HashSet<>();

        while (!pq.isEmpty()) {
            String u = pq.poll().getKey();
            if (!done.add(u)) continue;                          // already finalized
            for (Edge e : adj.get(u)) {
                int candidate = dist.get(u) + e.weight();
                if (candidate < dist.get(e.to())) {              // relax the edge
                    dist.put(e.to(), candidate);
                    previous.put(e.to(), u);
                    pq.add(Map.entry(e.to(), candidate));
                }
            }
        }
        return dist;
    }

    static List<String> pathTo(String target, Map<String, String> previous) {
        LinkedList<String> path = new LinkedList<>();
        for (String v = target; v != null; v = previous.get(v)) path.addFirst(v);
        return path;
    }

    /** Kahn's algorithm: repeatedly take a vertex with no incoming edges. Fails if there is a cycle. */
    List<String> topologicalSort() {
        Map<String, Integer> inDegree = new LinkedHashMap<>();
        for (String v : adj.keySet()) inDegree.put(v, 0);
        for (List<Edge> edges : adj.values()) for (Edge e : edges) inDegree.merge(e.to(), 1, Integer::sum);

        Deque<String> ready = new ArrayDeque<>();
        inDegree.forEach((v, d) -> { if (d == 0) ready.add(v); });
        List<String> order = new ArrayList<>();
        while (!ready.isEmpty()) {
            String v = ready.poll();
            order.add(v);
            for (Edge e : adj.get(v)) if (inDegree.merge(e.to(), -1, Integer::sum) == 0) ready.add(e.to());
        }
        if (order.size() != adj.size()) throw new IllegalStateException("graph has a cycle");
        return order;
    }

    public static void main(String[] args) {
        WeightedGraph g = new WeightedGraph();
        g.addEdge("S", "A", 4); g.addEdge("S", "B", 1); g.addEdge("B", "A", 2); g.addEdge("A", "C", 1);
        g.addEdge("B", "D", 5); g.addEdge("C", "D", 3); g.addEdge("C", "T", 6); g.addEdge("D", "T", 2);

        Map<String, String> previous = new HashMap<>();
        Map<String, Integer> dist = g.dijkstra("S", previous);
        for (String v : g.adj.keySet()) System.out.println("S -> " + v + ": " + dist.get(v) + "  via " + pathTo(v, previous));

        System.out.println("topological order: " + g.topologicalSort());
    }
}
