import { test } from "node:test";
import assert from "node:assert/strict";
import {
  unlock,
  remember,
  profile,
  finishWrites,
  backup,
  restore,
} from "../src/profiles.js";
test("Local profile separates guest data and restores the latest encrypted writes", async (t) => {
  const db = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => db.get(k) ?? null,
      setItem: (k, v) => db.set(k, v),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  await assert.rejects(unlock("new", "first-test", false));
  await unlock("new", "first-test", true);
  await assert.rejects(unlock("New", "second-test", true));
  remember("notes", "message", assert.fail);
  remember("notes", "unique-note-value 🌊", assert.fail);
  await finishWrites();
  const saved = db.get("xen-vault-new");
  assert(!saved.includes("unique-note-value"));
  assert(!saved.includes("first-test"));
  await assert.rejects(unlock("new", "second-test", false));
  await unlock("Other", "second-test", true);
  assert.equal(profile().values.notes, undefined);
  await unlock("NEW", "first-test", false);
  assert.equal(profile().values.notes, "unique-note-value 🌊");
  const vault = await backup();
  await assert.rejects(restore("Copy", "wrong", vault));
  await assert.rejects(restore("New", "first-test", vault));
  await restore("Copy", "first-test", vault);
  await unlock("Copy", "first-test", false);
  assert.equal(profile().values.notes, "unique-note-value 🌊");
});
