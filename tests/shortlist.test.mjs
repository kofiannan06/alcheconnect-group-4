import test, { afterEach } from "node:test";
import assert from "node:assert/strict";

// Exercise the storage boundary without browser packages or a build step.
const values = new Map();
let blockReads = false;
let blockWrites = false;
const storage = {
  getItem(key) {
    if (blockReads) throw new DOMException("Storage blocked", "SecurityError");
    return values.get(key) ?? null;
  },
  setItem(key, value) {
    if (blockWrites) throw new DOMException("Storage full", "QuotaExceededError");
    values.set(key, value);
  }
};
globalThis.window = new EventTarget();
window.localStorage = storage;
const {
  SHORTLIST_STORAGE_KEY: key,
  getSavedActivityIds,
  getShortlistReadMessage,
  setActivitySaved,
  subscribeToShortlist
} = await import("../js/shortlist.js");

afterEach(() => {
  values.clear();
  blockReads = false;
  blockWrites = false;
});

test("new shortlists start empty; saving is idempotent and removing updates the list", () => {
  assert.deepEqual(getSavedActivityIds(), []);
  assert.equal(setActivitySaved("pottery", true).ok, true);
  assert.equal(setActivitySaved("pottery", true).ok, true);
  setActivitySaved("sunrise-social-run", true);
  assert.deepEqual(getSavedActivityIds(), ["pottery", "sunrise-social-run"]);
  assert.deepEqual(setActivitySaved("pottery", false).ids, ["sunrise-social-run"]);
  assert.deepEqual(setActivitySaved("sunrise-social-run", false).ids, []);
});

test("stored duplicates, unknown IDs, objects and personal values cannot enter the shortlist", () => {
  storage.setItem(key, JSON.stringify([
    "pottery", "pottery", "unknown", "__proto__", null,
    { email: "demo@example.com" }, 42, "sunrise-social-run"
  ]));
  assert.deepEqual(getSavedActivityIds(), ["pottery", "sunrise-social-run"]);
  setActivitySaved("good-neighbour-project", true);
  assert.deepEqual(JSON.parse(values.get(key)), [
    "pottery", "sunrise-social-run", "good-neighbour-project"
  ]);
  assert.equal(values.get(key).includes("email"), false);
});

test("malformed or wrongly shaped storage is recoverable on the next save", () => {
  for (const invalid of ["not JSON", "null", '{"email":"demo@example.com"}', '"pottery"']) {
    storage.setItem(key, invalid);
    assert.deepEqual(getSavedActivityIds(), []);
    assert.match(getShortlistReadMessage(), /could not be read/);
    assert.equal(setActivitySaved("pottery", true).ok, true);
    assert.deepEqual(JSON.parse(values.get(key)), ["pottery"]);
  }
});

test("unknown activities cannot be added or overwrite a valid saved list", () => {
  setActivitySaved("pottery", true);
  assert.equal(setActivitySaved("unknown", true).ok, false);
  assert.equal(setActivitySaved("<script>", false).ok, false);
  assert.deepEqual(getSavedActivityIds(), ["pottery"]);
});

test("blocked reads produce a clear recovery message without throwing", () => {
  blockReads = true;
  assert.deepEqual(getSavedActivityIds(), []);
  assert.match(getShortlistReadMessage(), /Allow site storage/);
});

test("a failed write reports failure and preserves the actual saved state", () => {
  setActivitySaved("pottery", true);
  blockWrites = true;
  const result = setActivitySaved("sunrise-social-run", true);
  assert.equal(result.ok, false);
  assert.match(result.message, /could not save/);
  assert.deepEqual(getSavedActivityIds(), ["pottery"]);
});

test("only the app's shortlist key is changed", () => {
  storage.setItem("unrelated-preference", "keep");
  setActivitySaved("pottery", true);
  setActivitySaved("pottery", false);
  assert.equal(storage.getItem("unrelated-preference"), "keep");
});

test("subscribers update for local actions, other tabs and browser restoration", () => {
  let updates = 0;
  const unsubscribe = subscribeToShortlist(() => updates++);
  setActivitySaved("pottery", true);
  assert.equal(updates, 1);
  const unrelated = new Event("storage");
  unrelated.key = "unrelated-preference";
  window.dispatchEvent(unrelated);
  assert.equal(updates, 1);
  const changed = new Event("storage");
  changed.key = key;
  window.dispatchEvent(changed);
  window.dispatchEvent(new Event("pageshow"));
  assert.equal(updates, 3);
  unsubscribe();
  setActivitySaved("pottery", false);
  assert.equal(updates, 3);
});
