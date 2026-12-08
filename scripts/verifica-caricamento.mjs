import assert from "node:assert/strict";
import { mapWithConcurrency } from "../src/mondo/caricamento.js";

let active = 0;
let maximum = 0;
const result = await mapWithConcurrency([1, 2, 3, 4, 5, 6], 2, async (value) => {
  active += 1;
  maximum = Math.max(maximum, active);
  await Promise.resolve();
  active -= 1;
  return value * 2;
});
assert.deepEqual(result, [2, 4, 6, 8, 10, 12]);
assert.equal(maximum, 2, "the worker pool must respect its concurrency limit");
assert.deepEqual(await mapWithConcurrency([], 3, async x => x), []);
await assert.rejects(() => mapWithConcurrency([1, 2, 3], 2, async value => {
  if (value === 1) throw new Error("asset failed");
  await Promise.resolve();
  return value;
}), /asset failed/);
console.log("asset loading concurrency checks passed");
