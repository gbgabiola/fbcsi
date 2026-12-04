import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultWeeklySchedule, fixedGatherings, isFixedGathering, maximumGatherings, scheduleForDisplay, scheduleFromForm, validateWeeklySchedule } from "../lib/schedule.ts";

function formFor(entries) {
  const form = new FormData();
  for (const entry of entries) {
    form.append("scheduleDay", entry.day);
    form.append("scheduleGathering", entry.gathering);
    form.append("scheduleTime", entry.time);
  }
  return form;
}

const gathering = { day: "Monday", gathering: "Bible Study", time: "09:30" };

test("the default schedule preserves confirmed times and the unconfirmed Friday outreach", () => {
  const schedule = validateWeeklySchedule(defaultWeeklySchedule);
  assert.equal(schedule.length, 6);
  assert.deepEqual(schedule.filter(({ day }) => day === "Sunday").map(({ time }) => time), ["08:30", "09:30"]);
  assert.deepEqual(schedule.find(({ day }) => day === "Friday"), { day: "Friday", gathering: "Outreach in San Jose", time: "" });
});

test("schedule submissions retain additions, removals and edited days and names alongside fixed services", () => {
  const entries = [
    ...fixedGatherings,
    { day: "Monday", gathering: "  Bible Study  ", time: "18:15" },
    { day: "Saturday", gathering: "Community outreach", time: "" },
  ];
  const parsed = scheduleFromForm(formFor(entries));
  assert.deepEqual(parsed, [...fixedGatherings, { ...entries[2], gathering: "Bible Study" }, entries[3]]);
  assert.deepEqual(validateWeeklySchedule(JSON.parse(JSON.stringify(parsed))), parsed);
});

test("invalid, missing or oversized schedules cannot be published", () => {
  for (const value of [null, {}, [], Array(maximumGatherings + 1).fill(gathering),
    [...fixedGatherings, null], [...fixedGatherings, { ...gathering, day: "Someday" }],
    [...fixedGatherings, { ...gathering, gathering: " " }],
    [...fixedGatherings, { ...gathering, gathering: "x".repeat(81) }],
    [...fixedGatherings, { ...gathering, gathering: 42 }]]) {
    assert.throws(() => validateWeeklySchedule(value));
  }
  assert.equal(validateWeeklySchedule([...fixedGatherings, ...Array(maximumGatherings - 2).fill(gathering)]).length, maximumGatherings);
});

test("only complete 24-hour times or an intentionally blank time are accepted", () => {
  for (const time of ["24:00", "12:60", "9:30", "09:30:00", "9 AM", " ", 900, null]) {
    assert.throws(() => validateWeeklySchedule([...fixedGatherings, { ...gathering, time }]));
  }
  assert.deepEqual(scheduleForDisplay(["00:00", "12:00", "23:59", ""].map((time) => ({ ...gathering, time }))).map(({ start }) => start?.label ?? null), ["12:00 AM", "12:00 PM", "11:59 PM", null]);
});

test("incomplete or file-valued form fields are rejected", () => {
  const form = formFor(fixedGatherings);
  form.delete("scheduleTime");
  assert.throws(() => scheduleFromForm(form), /incomplete/);
  const fileForm = formFor(fixedGatherings);
  fileForm.set("scheduleGathering", new Blob(["not a name"]), "name.txt");
  assert.throws(() => scheduleFromForm(fileForm));
  assert.throws(() => scheduleFromForm(new FormData()), /between 2 and/);
});

test("public schedules sort by weekday and time without changing editor order", () => {
  const entries = [
    { ...gathering, day: "Saturday", time: "09:00" },
    { ...gathering, day: "Sunday", time: "" },
    { ...gathering, day: "Sunday", time: "09:30" },
    { ...gathering, day: "Sunday", time: "08:30" },
    { ...gathering, day: "Monday", time: "18:00" },
  ];
  const original = structuredClone(entries);
  const displayed = scheduleForDisplay(entries);
  assert.deepEqual(displayed.map(({ day, start }) => [day, start?.time ?? ""]), [
    ["Sunday", "08:30"], ["Sunday", "09:30"], ["Sunday", ""], ["Monday", "18:00"], ["Saturday", "09:00"],
  ]);
  assert.deepEqual(entries, original);
});

test("fixed Sunday Worship and Wednesday Prayer cannot be changed, removed or duplicated through a crafted submission", () => {
  assert.deepEqual(scheduleFromForm(formFor(fixedGatherings)), fixedGatherings);
  for (let index = 0; index < fixedGatherings.length; index++) {
    const fixed = fixedGatherings[index];
    assert.equal(isFixedGathering(fixed), true);
    for (const change of [{ day: "Friday" }, { gathering: "Different service" }, { time: "10:00" }, { time: "" }]) {
      const changed = fixedGatherings.map((entry, position) => position === index ? { ...entry, ...change } : entry);
      assert.throws(() => scheduleFromForm(formFor(changed)), /fixed and cannot/);
      assert.equal(isFixedGathering({ ...fixed, ...change }), false);
    }
    assert.throws(() => scheduleFromForm(formFor([...fixedGatherings.filter((_, position) => position !== index), gathering])), /fixed and cannot/);
    assert.throws(() => scheduleFromForm(formFor([...fixedGatherings, fixed])), /fixed and cannot/);
  }
  assert.equal(isFixedGathering(gathering), false);
});
