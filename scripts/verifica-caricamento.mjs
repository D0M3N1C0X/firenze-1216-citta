import assert from "node:assert/strict";
import { mapWithConcurrency } from "../src/mondo/caricamento.js";
import { qualitaIniziale } from "../src/mondo/qualita.js";

assert.equal(qualitaIniziale(null, true), "media");
assert.equal(qualitaIniziale(null, false), "alta");
assert.equal(qualitaIniziale("alta", true), "alta", "an explicit high-quality preference must win");
assert.equal(qualitaIniziale("media", false), "media", "an explicit balanced preference must win");
assert.equal(qualitaIniziale("invalid", true), "media", "unknown preferences must use the mobile fallback");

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
let started = 0;
await assert.rejects(() => mapWithConcurrency([1, 2, 3, 4], 2, async value => {
  started += 1;
  if (value === 1) throw new Error("asset failed");
  await Promise.resolve();
  return value;
}), /asset failed/);
assert.ok(started <= 2, "a failed asset must stop scheduling further downloads");
console.log("asset loading concurrency checks passed");
