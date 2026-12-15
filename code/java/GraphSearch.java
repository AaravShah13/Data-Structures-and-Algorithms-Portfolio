import java.util.*;

/** Breadth-first and depth-first search on an unweighted, undirected graph. */
public class GraphSearch {
    private final Map<Integer, List<Integer>> adj = new TreeMap<>();

    void addEdge(int u, int v) {
        adj.computeIfAbsent(u, k -> new ArrayList<>()).add(v);
        adj.computeIfAbsent(v, k -> new ArrayList<>()).add(u);
    }

    List<Integer> neighbors(int v) { return adj.getOrDefault(v, List.of()); }

    /** BFS visits vertices in rings of increasing distance, using a queue. */
    List<Integer> bfs(int start) {
        List<Integer> order = new ArrayList<>();
        Set<Integer> seen = new HashSet<>(List.of(start));
        Deque<Integer> queue = new ArrayDeque<>(List.of(start));
        while (!queue.isEmpty()) {
            int v = queue.poll();
            order.add(v);
            for (int w : neighbors(v)) {
                if (seen.add(w)) queue.add(w);                  // mark when enqueued, not when visited
            }
        }
        return order;
    }

    /** DFS goes as deep as possible before backing up (recursive version). */
    List<Integer> dfs(int start) {
        List<Integer> order = new ArrayList<>();
        dfs(start, new HashSet<>(), order);
        return order;
    }

    private void dfs(int v, Set<Integer> seen, List<Integer> order) {
        seen.add(v);
        order.add(v);
        for (int w : neighbors(v)) if (!seen.contains(w)) dfs(w, seen, order);
    }

    /** DFS with an explicit stack: same idea, no recursion limit. */
    List<Integer> dfsIterative(int start) {
        List<Integer> order = new ArrayList<>();
        Set<Integer> seen = new HashSet<>();
        Deque<Integer> stack = new ArrayDeque<>(List.of(start));
        while (!stack.isEmpty()) {
            int v = stack.pop();
            if (!seen.add(v)) continue;
            order.add(v);
            List<Integer> ns = neighbors(v);
            for (int i = ns.size() - 1; i >= 0; i--) if (!seen.contains(ns.get(i))) stack.push(ns.get(i));
        }
        return order;
    }

    /** In an unweighted graph BFS finds a shortest path (fewest edges). */
    List<Integer> shortestPath(int from, int to) {
        Map<Integer, Integer> cameFrom = new HashMap<>();
        cameFrom.put(from, null);
        Deque<Integer> queue = new ArrayDeque<>(List.of(from));
        while (!queue.isEmpty()) {
            int v = queue.poll();
            if (v == to) break;
            for (int w : neighbors(v)) if (!cameFrom.containsKey(w)) { cameFrom.put(w, v); queue.add(w); }
        }
        if (!cameFrom.containsKey(to)) return List.of();       // unreachable
        LinkedList<Integer> path = new LinkedList<>();
        for (Integer v = to; v != null; v = cameFrom.get(v)) path.addFirst(v);   // walk back
        return path;
    }

    /** Count connected components by starting a search from every unvisited vertex. */
    int countComponents() {
        Set<Integer> seen = new HashSet<>();
        int count = 0;
        for (int v : adj.keySet()) {
            if (seen.contains(v)) continue;
            count++;
            for (int w : bfs(v)) seen.add(w);
        }
        return count;
    }

    public static void main(String[] args) {
        GraphSearch g = new GraphSearch();
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {1, 4}, {2, 5}, {4, 6}, {5, 6}, {7, 8}};
        for (int[] e : edges) g.addEdge(e[0], e[1]);
        System.out.println("BFS from 0:        " + g.bfs(0));
        System.out.println("DFS from 0:        " + g.dfs(0));
        System.out.println("DFS (stack) from 0:" + g.dfsIterative(0));
        System.out.println("shortest 0 -> 6:   " + g.shortestPath(0, 6));
        System.out.println("path 0 -> 8:       " + g.shortestPath(0, 8) + " (different component)");
        System.out.println("components:        " + g.countComponents());
    }
}
