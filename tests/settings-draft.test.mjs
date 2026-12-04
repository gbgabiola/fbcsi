import assert from "node:assert/strict";
import { test } from "node:test";
import { settingsDraftSignature } from "../lib/settings-draft.ts";

function editorForm() {
  const form = new FormData();
  form.set("phone", "+639926202638");
  form.set("revision", "3");
  form.append("scheduleDay", "Sunday");
  form.append("scheduleTime", "09:30");
  form.append("scheduleDay", "Wednesday");
  form.append("scheduleTime", "18:00");
  return form;
}

test("revision and framework action metadata do not mark a settings draft as changed", () => {
  const form = editorForm();
  const original = settingsDraftSignature(form);
  form.set("revision", "4");
  form.set("$ACTION_ID_fixture", "framework token");
  assert.equal(settingsDraftSignature(form), original);
});

test("contact edits are detected and reverting the field restores the published signature", () => {
  const form = editorForm();
  const original = settingsDraftSignature(form);
  form.set("phone", "+639921234567");
  assert.notEqual(settingsDraftSignature(form), original);
  form.set("phone", "+639926202638");
  assert.equal(settingsDraftSignature(form), original);
});

test("repeated schedule fields retain changes in row count, order and blank times", () => {
  const form = editorForm();
  const original = settingsDraftSignature(form);
  form.append("scheduleDay", "Friday");
  form.append("scheduleTime", "");
  assert.notEqual(settingsDraftSignature(form), original);
  const changed = editorForm();
  changed.delete("scheduleTime");
  changed.append("scheduleTime", "18:00");
  changed.append("scheduleTime", "09:30");
  assert.notEqual(settingsDraftSignature(changed), original);
});
