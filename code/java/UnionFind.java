import java.util.*;

/** Union-Find (disjoint set union) with path compression and union by rank: nearly O(1) per operation. */
public class UnionFind {
    private final int[] parent;
    private final int[] rank;
    private int sets;

    public UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        sets = n;
        for (int i = 0; i < n; i++) parent[i] = i;     // everyone starts as their own root
    }

    /** Follow parents to the root; point every visited node straight at the root on the way back. */
    public int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);   // path compression
        return parent[x];
    }

    /** Merge the sets holding a and b. Returns false if they were already together. */
    public boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) { int t = ra; ra = rb; rb = t; }   // attach the shorter tree under the taller
        parent[rb] = ra;
        if (rank[ra] == rank[rb]) rank[ra]++;
        sets--;
        return true;
    }

    public boolean connected(int a, int b) { return find(a) == find(b); }
    public int setCount() { return sets; }

    record Edge(int u, int v, int w) {}

    /** Kruskal's minimum spanning tree: take the cheapest edges that don't form a cycle. */
    static List<Edge> kruskal(int n, List<Edge> edges) {
        List<Edge> sorted = new ArrayList<>(edges);
        sorted.sort(Comparator.comparingInt(Edge::w));
        UnionFind uf = new UnionFind(n);
        List<Edge> tree = new ArrayList<>();
        for (Edge e : sorted) if (uf.union(e.u(), e.v())) tree.add(e);   // union fails = cycle
        return tree;
    }

    public static void main(String[] args) {
        UnionFind uf = new UnionFind(10);
        int[][] pairs = {{0, 1}, {2, 3}, {1, 3}, {5, 6}, {7, 8}, {8, 9}, {6, 9}};
        for (int[] p : pairs) uf.union(p[0], p[1]);
        System.out.println("sets: " + uf.setCount());
        System.out.println("0 ~ 2? " + uf.connected(0, 2) + ", 0 ~ 5? " + uf.connected(0, 5) + ", 5 ~ 7? " + uf.connected(5, 7));
        System.out.println("union(3, 0) again? " + uf.union(3, 0) + " (already connected)");

        List<Edge> edges = List.of(new Edge(0, 1, 4), new Edge(0, 2, 3), new Edge(1, 2, 1),
            new Edge(1, 3, 2), new Edge(2, 3, 4), new Edge(3, 4, 2), new Edge(4, 5, 6), new Edge(3, 5, 7));
        List<Edge> mst = kruskal(6, edges);
        System.out.println("Kruskal MST: " + mst + ", total weight " + mst.stream().mapToInt(Edge::w).sum());
    }
}
