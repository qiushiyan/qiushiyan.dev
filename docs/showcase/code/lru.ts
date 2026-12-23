export const trace = ["A", "B", "A", "C", "A", "B"];

/** Reads that miss in a cache with room for `slots` keys. */
export function misses(slots: number) {
  const cache = new Set<string>();
  let count = 0;
  for (const key of trace) {
    if (!cache.delete(key)) count++;
    cache.add(key); // back in as the newest
    if (cache.size > slots) cache.delete(cache.values().next().value!);
  }
  return count;
}
