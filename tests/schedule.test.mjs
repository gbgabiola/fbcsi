import assert from "node:assert/strict";
import { test } from "node:test";
import {
  defaultWeeklySchedule,
  maximumGatherings,
  scheduleForDisplay,
  scheduleFromForm,
  validateWeeklySchedule,
} from "../lib/schedule.ts";

function formFor(entries) {
  const form = new FormData();
  for (const entry of entries) {
    form.append("scheduleDay", entry.day);
    form.append("scheduleGathering", entry.gathering);
    form.append("scheduleTime", entry.time);
  }
  return form;
}

const gathering = {
  day: "Sunday",
  gathering: "Worship Service",
  time: "09:30",
};

test("the default schedule preserves confirmed times and the unconfirmed Friday outreach", () => {
  const schedule = validateWeeklySchedule(defaultWeeklySchedule);
  assert.equal(schedule.length, 6);
  assert.deepEqual(
    schedule.filter(({ day }) => day === "Sunday").map(({ time }) => time),
    ["08:30", "09:30"],
  );
  assert.deepEqual(
    schedule.find(({ day }) => day === "Friday"),
    { day: "Friday", gathering: "Outreach in San Jose", time: "" },
  );
});

test("schedule submissions retain additions, removals and edited days and names", () => {
  const entries = [
    { day: "Monday", gathering: "  Bible Study  ", time: "18:15" },
    { day: "Saturday", gathering: "Community outreach", time: "" },
  ];
  const parsed = scheduleFromForm(formFor(entries));
  assert.deepEqual(parsed, [
    { ...entries[0], gathering: "Bible Study" },
    entries[1],
  ]);
  assert.deepEqual(
    validateWeeklySchedule(JSON.parse(JSON.stringify(parsed))),
    parsed,
  );
});

test("invalid, missing or oversized schedules cannot be published", () => {
  for (const value of [
    null,
    {},
    [],
    Array(maximumGatherings + 1).fill(gathering),
    [null],
    [{ ...gathering, day: "Someday" }],
    [{ ...gathering, gathering: " " }],
    [{ ...gathering, gathering: "x".repeat(81) }],
    [{ ...gathering, gathering: 42 }],
  ]) {
    assert.throws(() => validateWeeklySchedule(value));
  }
  assert.equal(
    validateWeeklySchedule(Array(maximumGatherings).fill(gathering)).length,
    maximumGatherings,
  );
});

test("only complete 24-hour times or an intentionally blank time are accepted", () => {
  for (const time of [
    "24:00",
    "12:60",
    "9:30",
    "09:30:00",
    "9 AM",
    " ",
    900,
    null,
  ]) {
    assert.throws(() => validateWeeklySchedule([{ ...gathering, time }]));
  }
  assert.deepEqual(
    scheduleForDisplay(
      ["00:00", "12:00", "23:59", ""].map((time) => ({ ...gathering, time })),
    ).map(({ start }) => start?.label ?? null),
    ["12:00 AM", "12:00 PM", "11:59 PM", null],
  );
});

test("incomplete or file-valued form fields are rejected without losing existing schedule data", () => {
  const form = formFor([gathering]);
  form.delete("scheduleTime");
  assert.throws(() => scheduleFromForm(form), /incomplete/);
  const fileForm = formFor([gathering]);
  fileForm.set("scheduleGathering", new Blob(["not a name"]), "name.txt");
  assert.throws(() => scheduleFromForm(fileForm), /Check gathering 1/);
  assert.throws(() => scheduleFromForm(new FormData()), /between 1 and/);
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
  assert.deepEqual(
    displayed.map(({ day, start }) => [day, start?.time ?? ""]),
    [
      ["Sunday", "08:30"],
      ["Sunday", "09:30"],
      ["Sunday", ""],
      ["Monday", "18:00"],
      ["Saturday", "09:00"],
    ],
  );
  assert.deepEqual(entries, original);
});

test("regular Sunday Worship and Wednesday Prayer keep their defaults but remain editable by the administrator", () => {
  const entries = defaultWeeklySchedule.map((entry) => {
    if (entry.day === "Sunday" && entry.gathering === "Worship Service")
      return { ...entry, time: "10:00" };
    if (entry.day === "Wednesday" && entry.gathering === "Prayer Meeting")
      return { ...entry, time: "19:00" };
    return { ...entry };
  });
  const parsed = scheduleFromForm(formFor(entries));
  assert.equal(
    parsed.find(({ gathering }) => gathering === "Worship Service").time,
    "10:00",
  );
  assert.equal(
    parsed.find(({ gathering }) => gathering === "Prayer Meeting").time,
    "19:00",
  );
  assert.equal(
    defaultWeeklySchedule.find(
      ({ gathering }) => gathering === "Worship Service",
    ).time,
    "09:30",
  );
  assert.equal(
    defaultWeeklySchedule.find(
      ({ gathering }) => gathering === "Prayer Meeting",
    ).time,
    "18:00",
  );
});
test("schedule errors name the input to correct in the failing row", () => {
  const cases = [
    [{ ...gathering, day: "Someday" }, "scheduleDay"],
    [{ ...gathering, gathering: " " }, "scheduleGathering"],
    [{ ...gathering, time: "25:00" }, "scheduleTime"],
  ];
  for (const [invalid, field] of cases) {
    assert.throws(
      () => validateWeeklySchedule([gathering, invalid]),
      (error) =>
        error.field === field &&
        error.index === 1 &&
        /Check gathering 2/.test(error.message),
    );
  }
});
