import { test } from "node:test";
import assert from "node:assert/strict";
import {
  newDraft,
  extract,
  confirmEntry,
  compareBreak,
  appendReflection,
  reviseEntry,
  demoNow,
  command,
  durationFrom,
  validateDraft,
} from "../src/domain.js";
import "fake-indexeddb/auto";
import {
  saveOnce,
  listEntries,
  writeDraft,
  readDraft,
  resetAll,
} from "../src/storage.js";
function arjun(minutes = "10") {
  return confirmEntry(
    {
      ...newDraft("arjun"),
      transcript: "I want to win it back. Start a ten-minute break.",
      decision: "Start a break.",
      reason: "I want to win it back.",
      duration: minutes,
    },
    new Date("2026-11-29T10:00:00Z"),
  );
}
test("comparison uses next opening, not closing time", () => {
  const e = { ...arjun(), evidenceLoaded: true };
  assert.deepEqual(compareBreak(e), {
    kind: "comparison",
    waited: 3,
    early: 7,
    planned: 10,
  });
  assert.equal(compareBreak({ ...arjun("5"), evidenceLoaded: true }).early, 2);
});
test("missing records and no plan cannot produce a judgment", () => {
  assert.equal(compareBreak(arjun()).kind, "missing");
  assert.equal(
    compareBreak({ ...arjun(""), evidenceLoaded: true }).kind,
    "no-plan",
  );
});
test("extract mixed language, correct only duration, never infer reason", () => {
  let e = extract(
    "Chaar hazaar ka loss hua. I want to win it back. Start a ten-minute break.",
  );
  assert.equal(e.loss, "4000");
  assert.equal(e.duration, "10");
  assert.equal(e.reason, "I want to win it back.");
  const c = extract("Five, not ten", e);
  assert.equal(c.duration, "5");
  assert.equal(c.reason, e.reason);
  assert.equal(extract("Buy ABC").reason, "");
});
test("Hindi numerals and durations; invalid duration rejected", () => {
  assert.equal(durationFrom("दस मिनट का ब्रेक"), 10);
  assert.equal(durationFrom("५ मिनट"), 5);
  assert.equal(durationFrom("fifteen minutes"), 15);
  assert.equal(durationFrom("2000 minutes"), null);
  assert.ok(validateDraft({ ...arjun(), transcript: "x", duration: "-1" }));
});
test("confirmation phrases do not accept negated confirmation", () => {
  assert.equal(command("Yes, save it."), "save");
  assert.equal(command("Do not save it"), null);
  assert.equal(command("सेव कर दो"), "save");
});
test("correction and reflection preserve original wording and deduplicate reflection", () => {
  const e = arjun();
  const r = { id: "reflection", text: "I entered before my break ended." };
  let n = appendReflection(e, r);
  n = appendReflection(n, r);
  n = reviseEntry(n, "A later correction", "A different reason");
  assert.equal(n.reflections.length, 1);
  assert.equal(n.originalTranscript, e.originalTranscript);
  assert.equal(n.decision, e.decision);
  assert.equal(n.revisions.length, 1);
});
test("deadline does not reset after refresh or background time", () => {
  const e = arjun();
  assert.equal(e.deadline, "2026-11-10T04:42:00.000Z");
  assert.equal(
    demoNow(JSON.parse(JSON.stringify(e)), Date.parse(e.clockAnchor) + 180000),
    Date.parse(e.committedAt) + 180000,
  );
});
test("IndexedDB confirmation is atomic, duplicate calls preserve original and remove draft", async () => {
  await resetAll();
  const e = arjun();
  await writeDraft({ text: "partial" });
  await Promise.all([
    saveOnce(e),
    saveOnce({ ...e, originalTranscript: "do not overwrite" }),
  ]);
  const all = await listEntries();
  assert.equal(all.length, 1);
  assert.equal(all[0].originalTranscript, e.originalTranscript);
  assert.equal(await readDraft(), undefined);
  await writeDraft({...e, transcript:"late autosave"});
  assert.equal(await readDraft(), undefined);
  await resetAll();
});
