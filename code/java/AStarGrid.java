import java.util.*;

/** Pathfinding on a grid: Dijkstra vs A*. '#' = wall, '~' = mud (costs 5), '.' = open (costs 1). */
public class AStarGrid {
    static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    record Result(List<int[]> path, int cost, int expanded) {}

    static int cost(char c) { return c == '~' ? 5 : 1; }

    // Manhattan distance: never overestimates on a 4-direction grid, so A* stays optimal
    static int heuristic(int r, int c, int[] goal) { return Math.abs(r - goal[0]) + Math.abs(c - goal[1]); }

    /** useHeuristic=false gives Dijkstra; true gives A* (priority = cost so far + estimate). */
    static Result search(String[] grid, int[] start, int[] goal, boolean useHeuristic) {
        int rows = grid.length, cols = grid[0].length();
        int[][] best = new int[rows][cols];
        for (int[] row : best) Arrays.fill(row, Integer.MAX_VALUE);
        int[][][] from = new int[rows][cols][];
        boolean[][] closed = new boolean[rows][cols];

        // queue entries: {priority, row, col}
        PriorityQueue<int[]> open = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        best[start[0]][start[1]] = 0;
        open.add(new int[]{0, start[0], start[1]});
        int expanded = 0;

        while (!open.isEmpty()) {
            int[] cur = open.poll();
            int r = cur[1], c = cur[2];
            if (closed[r][c]) continue;
            closed[r][c] = true;
            expanded++;
            if (r == goal[0] && c == goal[1]) break;

            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr].charAt(nc) == '#') continue;
                int g = best[r][c] + cost(grid[nr].charAt(nc));
                if (g < best[nr][nc]) {
                    best[nr][nc] = g;
                    from[nr][nc] = new int[]{r, c};
                    int f = g + (useHeuristic ? heuristic(nr, nc, goal) : 0);
                    open.add(new int[]{f, nr, nc});
                }
            }
        }
        LinkedList<int[]> path = new LinkedList<>();
        if (best[goal[0]][goal[1]] == Integer.MAX_VALUE) return new Result(path, -1, expanded);
        for (int[] p = goal; p != null; p = from[p[0]][p[1]]) path.addFirst(p);
        return new Result(path, best[goal[0]][goal[1]], expanded);
    }

    static void draw(String[] grid, List<int[]> path) {
        char[][] g = new char[grid.length][];
        for (int i = 0; i < grid.length; i++) g[i] = grid[i].toCharArray();
        for (int[] p : path) g[p[0]][p[1]] = '*';
        for (char[] row : g) System.out.println("  " + new String(row));
    }

    public static void main(String[] args) {
        String[] grid = {
            "..........",
            "..####....",
            ".....#.~~.",
            ".###.#.~~.",
            ".....#....",
            "...#......",
        };
        int[] start = {0, 0}, goal = {5, 9};
        Result dijkstra = search(grid, start, goal, false);
        Result astar = search(grid, start, goal, true);
        System.out.println("Dijkstra: cost " + dijkstra.cost() + ", expanded " + dijkstra.expanded() + " cells");
        System.out.println("A*:       cost " + astar.cost() + ", expanded " + astar.expanded() + " cells");
        draw(grid, astar.path());
    }
}
