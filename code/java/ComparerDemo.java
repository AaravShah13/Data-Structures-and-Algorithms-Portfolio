import java.util.*;

/** A Comparator is a separate ordering object: sort the same class many different ways. */
public class ComparerDemo {

    record Song(String title, String artist, int seconds, int plays) {}

    // A comparator written as a full class
    static class ByLength implements Comparator<Song> {
        @Override public int compare(Song a, Song b) { return Integer.compare(a.seconds(), b.seconds()); }
    }

    public static void main(String[] args) {
        List<Song> songs = new ArrayList<>(List.of(
            new Song("Orbit", "Nova", 214, 900), new Song("Echo", "Lumen", 187, 1500),
            new Song("Drift", "Nova", 241, 1500), new Song("Pulse", "Arc", 199, 300)));

        songs.sort(new ByLength());
        System.out.println("by length:  " + titles(songs));

        songs.sort(Comparator.comparing(Song::title));                       // from a key
        System.out.println("by title:   " + titles(songs));

        songs.sort(Comparator.comparingInt(Song::plays).reversed()            // most played first...
                             .thenComparing(Song::title));                    // ...ties by title
        System.out.println("top plays:  " + titles(songs));

        songs.sort(Comparator.comparing(Song::artist).thenComparing(Song::seconds, Comparator.reverseOrder()));
        System.out.println("by artist, longest first: " + titles(songs));

        // Comparators also configure sorted collections and priority queues
        TreeMap<String, Integer> caseless = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        caseless.put("banana", 1); caseless.put("Apple", 2); caseless.put("cherry", 3); caseless.put("APPLE", 4);
        System.out.println("case-insensitive TreeMap: " + caseless);

        PriorityQueue<Song> shortestFirst = new PriorityQueue<>(new ByLength());
        shortestFirst.addAll(songs);
        System.out.println("PriorityQueue poll: " + shortestFirst.poll().title());
    }

    static List<String> titles(List<Song> s) { return s.stream().map(Song::title).toList(); }
}
