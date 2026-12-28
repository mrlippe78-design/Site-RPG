import assert from "node:assert/strict";
import test from "node:test";
import { LANES, MAX_TURNS, PETS, startTrial, stepTrial } from "../src/expedition.mjs";

test("each new trial is identical, and an unknown pet does not silently substitute", () => {
  assert.deepEqual(startTrial("brasa"), startTrial("brasa"));
  assert.equal(LANES.length, 3);
  assert.deepEqual(startTrial("brasa").cue.lanes, [1]);
  assert.throws(() => startTrial("fake"), RangeError);
});

test("movement avoids an announced hit and illegal moves do not consume the turn", () => {
  const start = startTrial("brasa");
  for (const lane of [-1, 1, 3, 1.5, "2"]) assert.equal(stepTrial(start, { type: "move", lane }), start);
  const left = stepTrial(start, { type: "move", lane: 0 });
  assert.equal(left.hp, start.maxHp);
  assert.equal(left.turn, 2);
  assert.equal(left.lane, 0);
  assert.equal(stepTrial(left, { type: "move", lane: 2 }), left);
  assert.equal(start.turn, 1);
  assert.deepEqual(start.log, []);
});

test("guard mitigates damage and recharges without harming the enemy", () => {
  const start = startTrial("brasa");
  const guard = stepTrial(start, { type: "guard" });
  assert.equal(guard.hp, start.hp);
  assert.equal(guard.enemyHp, start.enemyHp);
  assert.equal(guard.energy, 3);
  assert.equal(stepTrial({ ...start, energy: 4 }, { type: "guard" }).energy, 4);
});

test("each companion has a distinct skill, with insufficient energy preserving state", () => {
  const brasa = stepTrial(startTrial("brasa"), { type: "skill" });
  const neblina = stepTrial(startTrial("neblina"), { type: "skill" });
  const musgo = stepTrial({ ...startTrial("musgo"), hp: 12 }, { type: "skill" });
  assert.deepEqual([brasa.log[0].dealt, brasa.log[0].taken, brasa.energy], [8, 5, 0]);
  assert.deepEqual([neblina.log[0].dealt, neblina.log[0].taken, neblina.energy], [4, 0, 0]);
  assert.deepEqual([musgo.log[0].dealt, musgo.log[0].healed, musgo.log[0].taken], [4, 4, 3]);
  assert.equal(stepTrial(brasa, { type: "skill" }), brasa);
});

test("victory prevents retaliation; terminal trials cannot be modified", () => {
  const result = stepTrial({ ...startTrial("brasa"), hp: 1, enemyHp: 1 }, { type: "strike" });
  assert.deepEqual([result.status, result.hp, result.cue], ["won", 1, null]);
  assert.equal(stepTrial(result, { type: "strike" }), result);
  const defeated = stepTrial({ ...startTrial("brasa"), hp: 1 }, { type: "strike" });
  assert.equal(defeated.status, "lost");
  const timedOut = stepTrial({ ...startTrial("musgo"), turn: MAX_TURNS }, { type: "guard" });
  assert.equal(timedOut.status, "lost");
  assert.equal(timedOut.cue, null);
});

const actions = [{ type: "guard" }, { type: "strike" }, { type: "skill" }, ...LANES.map((_, lane) => ({ type: "move", lane }))];
for (const pet of PETS) test(pet.name + " can win the unchanged deterministic trial", () => {
  const queue = [startTrial(pet.id)];
  const visited = new Set();
  let winner;
  for (let i = 0; i < queue.length && !winner; ++i) {
    for (const action of actions) {
      const next = stepTrial(queue[i], action);
      if (next === queue[i] || next.status === "lost") continue;
      if (next.status === "won") { winner = next; break; }
      const key = [next.turn, next.lane, next.hp, next.enemyHp, next.energy].join(":");
      if (!visited.has(key)) {
        visited.add(key);
        queue.push(next);
      }
    }
  }
  assert.notEqual(winner, undefined, "no valid series of decisions can win for this pet");
  assert.ok(winner.hp > 0 && winner.turn <= MAX_TURNS);
  const path = winner.log.map(({ type, lane }) => ({ type, lane }));
  assert.deepEqual(path.reduce(stepTrial, startTrial(pet.id)), winner);
});
