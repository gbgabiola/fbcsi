import assert from "node:assert/strict";
import { test } from "node:test";
import {
  eventLocalTime,
  eventOccurrences,
  validateEvent,
} from "../lib/event-fields.ts";
import { calendarDocument, foldCalendarLine } from "../lib/event-calendar.ts";

const id = "4233d028-8607-413e-8d58-0f5369363b7c";
const now = Date.parse("2026-12-05T00:00:00Z");
function form(changes = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    id,
    revision: "0",
    title: "Saturday Outreach: San Isidro, Bacolor",
    description:
      "Join the church outreach at 9:00 AM for Bible teaching and prayer. Please contact Fundamental Baptist Church for the meeting point and transportation details.",
    location: "San Isidro, Bacolor, Pampanga",
    intent: "draft",
    startsAt: "2026-12-12T09:00",
    endsAt: "2026-12-12T11:00",
    recurrence: "none",
    recurrenceUntil: "",
    skippedDates: "",
    ...changes,
  }))
    data.set(key, value);
  return data;
}
function event(changes = {}) {
  return {
    ...validateEvent(form({ intent: "published", ...changes })),
    revision: 1,
    updatedAt: "2026-12-05T00:00:00.000Z",
  };
}

test("dated outreach preserves detailed content and converts Philippine times to UTC", () => {
  const record = validateEvent(form());
  assert.equal(record.title, "Saturday Outreach: San Isidro, Bacolor");
  assert.equal(record.location, "San Isidro, Bacolor, Pampanga");
  assert.equal(record.startsAt, "2026-12-12T01:00:00.000Z");
  assert.equal(record.endsAt, "2026-12-12T03:00:00.000Z");
  assert.equal(eventLocalTime(record.startsAt), "2026-12-12T09:00");
  assert.deepEqual(record.skippedDates, []);
});

test("weekly outreach includes its final date and omits only the selected meeting dates", () => {
  const series = event({
    recurrence: "weekly",
    recurrenceUntil: "2026-12-26",
    skippedDates: "2026-12-19\n2026-12-19",
  });
  assert.deepEqual(series.skippedDates, ["2026-12-19"]);
  assert.deepEqual(
    eventOccurrences([series], now).map((item) => item.occurrenceDate),
    ["2026-12-12", "2026-12-26"],
  );
  assert.deepEqual(
    eventOccurrences([series], Date.parse("2026-12-12T02:00:00Z")).map(
      (item) => item.occurrenceDate,
    ),
    ["2026-12-12", "2026-12-26"],
  );
  assert.deepEqual(
    eventOccurrences([series], Date.parse("2026-12-12T03:00:00Z")).map(
      (item) => item.occurrenceDate,
    ),
    ["2026-12-26"],
  );
});

test("recurrence uses the Philippine meeting date even when UTC is the previous day", () => {
  const series = event({
    title: "Early Morning Prayer Gathering",
    startsAt: "2026-12-07T00:30",
    endsAt: "2026-12-07T01:30",
    recurrence: "weekly",
    recurrenceUntil: "2026-12-21",
    skippedDates: "2026-12-14",
  });
  const occurrences = eventOccurrences([series], now);
  assert.deepEqual(
    occurrences.map((item) => item.occurrenceDate),
    ["2026-12-07", "2026-12-21"],
  );
  assert.equal(occurrences[0].occurrenceStart, "2026-12-06T16:30:00.000Z");
  const calendar = calendarDocument([series], "https://fbcsi.vercel.app");
  assert.ok(calendar.includes("EXDATE:20261213T163000Z"));
});

test("invalid dates, reversed or excessive durations, and malformed identifiers are rejected", () => {
  for (const change of [
    { startsAt: "2026-02-31T09:00" },
    { startsAt: "2026-12-12T24:00" },
    { endsAt: "2026-12-12T09:00" },
    { endsAt: "2026-12-20T11:00" },
    { title: " " },
    { description: " " },
    { location: " " },
    { title: "x".repeat(121) },
    { description: "x".repeat(3001) },
    { location: "x".repeat(201) },
    { id: "../events" },
    { revision: "-1" },
    { revision: "1.5" },
    { revision: "99999999999999999999" },
    { intent: "delete" },
    { recurrence: "daily" },
  ])
    assert.throws(() => validateEvent(form(change)));
  const data = form();
  data.set("description", new Blob(["Outreach details"]), "outreach.txt");
  assert.throws(() => validateEvent(data));
});

test("recurrence is bounded and skipped dates must fall on an actual weekly gathering", () => {
  for (const change of [
    { recurrenceUntil: "2026-12-26" },
    { skippedDates: "2026-12-12" },
    { recurrence: "weekly", recurrenceUntil: "2028-01-01" },
    { recurrence: "weekly", recurrenceUntil: "2026-12-11" },
    {
      recurrence: "weekly",
      recurrenceUntil: "2026-12-26",
      skippedDates: "2026-12-20",
    },
    {
      recurrence: "weekly",
      recurrenceUntil: "2026-12-26",
      skippedDates: "2027-01-02",
    },
    {
      recurrence: "weekly",
      recurrenceUntil: "2026-12-26",
      skippedDates: "2026-02-31",
    },
  ])
    assert.throws(() => validateEvent(form(change)));
});

test("public occurrences exclude drafts, archived and ended events while retaining cancellation notices", () => {
  const published = event();
  const cancelled = { ...published, id: "cancelled", status: "cancelled" };
  assert.deepEqual(
    eventOccurrences(
      [
        published,
        { ...published, id: "draft", status: "draft" },
        { ...published, id: "archived", status: "archived" },
        cancelled,
      ],
      now,
    ).map((item) => item.id),
    [id, "cancelled"].sort(),
  );
  assert.deepEqual(
    eventOccurrences([published], Date.parse(published.endsAt)),
    [],
  );
  assert.deepEqual(
    eventOccurrences([published], now, Date.parse("2026-12-11T00:00:00Z")),
    [],
  );
});

test("weekly gatherings remain bounded for old or long-running series", () => {
  const series = event({
    startsAt: "2026-01-03T09:00",
    endsAt: "2026-01-03T11:00",
    recurrence: "weekly",
    recurrenceUntil: "2027-01-02",
  });
  const items = eventOccurrences([series], now);
  assert.ok(items.length > 0 && items.length <= 14);
  assert.ok(items.every((item) => Date.parse(item.occurrenceEnd) > now));
});

test("calendar exports preserve recurrence, skipped dates, timestamps and stable cancellation identity", () => {
  const series = event({
    recurrence: "weekly",
    recurrenceUntil: "2026-12-26",
    skippedDates: "2026-12-19",
  });
  const original = calendarDocument([series], "https://fbcsi.vercel.app");
  assert.ok(original.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(original.endsWith("END:VCALENDAR\r\n"));
  assert.ok(original.includes("DTSTART:20261212T010000Z"));
  assert.ok(original.includes("DTEND:20261212T030000Z"));
  assert.ok(original.includes("RRULE:FREQ=WEEKLY;UNTIL=20261226T155959Z"));
  assert.ok(original.includes("EXDATE:20261219T010000Z"));
  const cancelled = calendarDocument(
    [{ ...series, status: "cancelled", revision: 2 }],
    "https://fbcsi.vercel.app",
  );
  assert.equal(
    cancelled.match(/UID:([^\r]+)/)[1],
    original.match(/UID:([^\r]+)/)[1],
  );
  assert.ok(cancelled.includes("STATUS:CANCELLED\r\n"));
  assert.ok(cancelled.includes("SEQUENCE:2\r\n"));
});

test("single gathering downloads export only the selected occurrence", () => {
  const series = event({
    recurrence: "weekly",
    recurrenceUntil: "2026-12-26",
    skippedDates: "",
  });
  const occurrence = eventOccurrences([series], now)[1];
  const calendar = calendarDocument(
    [series],
    "https://fbcsi.vercel.app",
    occurrence,
  );
  assert.ok(calendar.includes("DTSTART:20261219T010000Z"));
  assert.equal(calendar.includes("RRULE:"), false);
  assert.equal(calendar.includes("EXDATE:"), false);
});

test("calendar text escapes delimiters and prevents content-line injection", () => {
  const record = event();
  const calendar = calendarDocument(
    [
      {
        ...record,
        description:
          "Bring a Bible; invite a friend, and pray.\r\nBEGIN:VEVENT\nBack\\entrance",
      },
    ],
    "https://fbcsi.vercel.app",
  ).replace(/\r\n[ \t]/g, "");
  assert.ok(
    calendar.includes("SUMMARY:Saturday Outreach: San Isidro\\, Bacolor"),
  );
  assert.ok(
    calendar.includes(
      "DESCRIPTION:Bring a Bible\\; invite a friend\\, and pray.\\nBEGIN:VEVENT\\nBack\\\\entrance",
    ),
  );
  assert.equal(calendar.match(/(?:^|\r\n)BEGIN:VEVENT/g).length, 1);
});

test("calendar line folding respects UTF-8 byte limits without splitting characters", () => {
  const line =
    "DESCRIPTION:" +
    "Manalangin para sa komunidad — sama-sama tayong maglingkod. ".repeat(8) +
    "🙏".repeat(8);
  const folded = foldCalendarLine(line);
  for (const part of folded.split("\r\n"))
    assert.ok(Buffer.byteLength(part, "utf8") <= 75);
  assert.equal(folded.replace(/\r\n /g, ""), line);
});

test("calendar serialization never exports private drafts or archived records", () => {
  const gathering = event();
  const calendar = calendarDocument(
    [
      { ...gathering, title: "Church Family Fellowship", status: "draft" },
      {
        ...gathering,
        title: "Previous Wednesday Prayer Meeting",
        status: "archived",
      },
    ],
    "https://fbcsi.vercel.app",
  );
  assert.equal(calendar.includes("BEGIN:VEVENT"), false);
  assert.equal(calendar.includes("Church Family Fellowship"), false);
  assert.equal(calendar.includes("Previous Wednesday Prayer Meeting"), false);
});
