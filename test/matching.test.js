import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { bestGroup, candidates, scorePair } from "../utils/groupMatching.js";
import { metrics, observeMatch } from "../utils/matchMetrics.js";

test("preferences change the best trio and budget and commute constrain eligibility", () => {
  const person = { name: "You", budget: 8000, commute: 30, sleep: 0, clean: 0, guests: 0 };
  const early = bestGroup(person, 21000, 20);
  assert.deepEqual(early.names, ["You", "Aditi", "Meera"]);
  assert.equal(early.score, 82.5);
  const late = bestGroup({ ...person, sleep: 2, clean: 2, guests: 2 }, 21000, 20);
  assert.deepEqual(late.names, ["You", "Kabir", "Rohan"]);
  assert.equal(bestGroup(person, 60000, 20), null);
  assert.equal(bestGroup(person, 21000, 31), null);
  assert.equal(bestGroup(person, 21000, 20, [candidates[0]]), null);
  assert.equal(scorePair(candidates[0], candidates[1]).score, 0);
});

test("metrics count completed, invalid and aborted requests once", () => {
  const middleware = observeMatch("group");
  for (const [finished, status] of [[true, 200], [true, 400], [false, 200]]) {
    const res = Object.assign(new EventEmitter(), { writableFinished: finished, statusCode: status });
    middleware({}, res, () => {});
    if (finished) res.emit("finish");
    res.emit("close");
  }
  let output;
  metrics({}, { set() { return this; }, send(s) { output = s; } });
  assert.match(output, /outcome="success"} 1\n/);
  assert.match(output, /outcome="failed"} 2\n/);
  assert.match(output, /duration_seconds_total\{operation="group"} [\d.e+-]+\n/);
});
