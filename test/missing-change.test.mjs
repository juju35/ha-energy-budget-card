import assert from "node:assert/strict";
import { test } from "node:test";
import { ebRows } from "../src/shared/budget.js";

test("missing meter changes stay unknown while a measured zero counts", () => {
  const meter = [{ start: 1, change: null }, { start: 2, change: 0 }];
  const cost = [{ start: 1, change: 3 }, { start: 2, change: null }];
  assert.deepEqual(ebRows({ meter, cost }, { energy: ["meter"], cost: ["cost"] }), [
    { t: 1, kwh: null, amount: 3 },
    { t: 2, kwh: 0, amount: null },
  ]);
});
