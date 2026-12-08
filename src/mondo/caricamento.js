// A small, deterministic concurrency limiter for independent startup assets.
// On failure it stops scheduling new work and waits for in-flight tasks to settle.
export async function mapWithConcurrency(items, limit, task) {
  if (!Array.isArray(items)) throw new TypeError("items must be an array");
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("limit must be a positive integer");
  if (typeof task !== "function") throw new TypeError("task must be a function");
  const results = new Array(items.length);
  let next = 0;
  let failure;
  const worker = async () => {
    while (!failure) {
      const index = next++;
      if (index >= items.length) return;
      try {
        results[index] = await task(items[index], index);
      } catch (error) {
        failure = error;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  if (failure) throw failure;
  return results;
}
