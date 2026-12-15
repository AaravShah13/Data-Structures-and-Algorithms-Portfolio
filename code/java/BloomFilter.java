import java.nio.charset.StandardCharsets;
import java.util.BitSet;

/** A Bloom filter: a bit array plus k hash functions. "No" is certain; "yes" might be a false positive. */
public class BloomFilter {
    private final BitSet bits;
    private final int m;          // number of bits
    private final int k;          // number of hash functions

    public BloomFilter(int m, int k) { this.m = m; this.k = k; this.bits = new BitSet(m); }

    /** Pick m and k for n expected items and a target false-positive rate p. */
    public static BloomFilter forCapacity(int n, double p) {
        int m = (int) Math.ceil(-n * Math.log(p) / (Math.log(2) * Math.log(2)));
        int k = Math.max(1, (int) Math.round((double) m / n * Math.log(2)));
        return new BloomFilter(m, k);
    }

    // FNV-1a hash with a seed, so we can make many different hash functions
    private static int fnv(byte[] data, int seed) {
        int h = 0x811C9DC5 ^ seed;
        for (byte b : data) { h ^= b; h *= 0x01000193; }
        return h;
    }

    // Double hashing: the i-th hash is h1 + i*h2, which is as good as k independent hashes
    private int position(byte[] data, int i) {
        int h1 = fnv(data, 0), h2 = fnv(data, 0x5bd1e995) | 1;
        return Math.floorMod(h1 + i * h2, m);
    }

    public void add(String item) {
        byte[] data = item.getBytes(StandardCharsets.UTF_8);
        for (int i = 0; i < k; i++) bits.set(position(data, i));
    }

    public boolean mightContain(String item) {
        byte[] data = item.getBytes(StandardCharsets.UTF_8);
        for (int i = 0; i < k; i++) if (!bits.get(position(data, i))) return false;   // any 0 bit = definitely not
        return true;
    }

    public static void main(String[] args) {
        BloomFilter small = new BloomFilter(32, 3);
        for (String w : new String[]{"apple", "banana", "cherry"}) small.add(w);
        System.out.println("m=32, k=3 bits set: " + small.bits.cardinality());
        System.out.println("apple? " + small.mightContain("apple") + ", grape? " + small.mightContain("grape"));

        BloomFilter f = forCapacity(10_000, 0.01);
        for (int i = 0; i < 10_000; i++) f.add("user" + i);
        int falsePositives = 0;
        for (int i = 10_000; i < 20_000; i++) if (f.mightContain("user" + i)) falsePositives++;
        System.out.printf("n=10,000, m=%,d bits (%.1f KB), k=%d: false positive rate %.2f%% (target 1%%)%n",
            f.m, f.m / 8192.0, f.k, falsePositives / 100.0);
    }
}
