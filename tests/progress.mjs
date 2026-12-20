import assert from "node:assert/strict";
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => memory.get(k),
  setItem: (k, v) => memory.set(k, v),
};
let bookmark = "11";
globalThis.sessionStorage = {
  removeItem(k) {
    if (k === "amanverse.page") bookmark = undefined;
  },
};
const a = await import("../records.js");
const order = [];
a.on("unlock", (m) => order.push(m.id));
assert.equal(a.medals.length, 20);
assert.equal(new Set(a.medals.map((m) => m.id)).size, 20);
a.remember("7-1");
assert.equal(order.length, 0);
assert.equal(a.unlock("beyond_the_horizon"), true);
const date = a.profile.achievements.beyond_the_horizon;
assert.ok(Number.isFinite(Date.parse(date)));
assert.equal(a.unlock("beyond_the_horizon"), false);
assert.deepEqual(order, ["beyond_the_horizon"]);
a.profile.amiFinale = true;
a.save();
const b = await import("../records.js?reload=1");
assert.equal(b.profile.achievements.beyond_the_horizon, date);
assert.equal(b.unlock("beyond_the_horizon"), false);
assert.ok(b.seen.has("7-1"));
for (const { id, count } of a.medals.slice(0, -1)) {
  if (count) {
    for (let i = 0; i < count; i++) {
      assert.equal(a.earned(id), false);
      a.discover(id, i);
      a.discover(id, i);
    }
    assert.equal(a.profile.logs[id].length, count);
  } else if (id === "bond") {
    for (let i = 0; i < 10; i++) a.bond();
  } else a.unlock(id);
  assert.equal(a.earned(id), true);
}
assert.equal(order.length, 20);
assert.equal(order.at(-1), "master");
assert.ok(a.profile.preference.gold && a.profile.preference.constellation);
a.resetProgress();
const c = await import("../records.js?reload=2");
assert.deepEqual(c.profile, c.fresh());
assert.equal(bookmark, undefined);
assert.equal(c.seen.size, 0);
assert.equal(c.unlock("beyond_the_horizon"), true);
console.log(
  "PASS · 20 unique IDs, duplicate suppression, discovery counters, timestamps, mastery, storage reload, reset and rediscovery",
);
