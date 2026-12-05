import assert from "node:assert/strict";
import { test } from "node:test";
import {
  serializeContentExport,
  inspectContentExport,
  ContentExportLimitError,
} from "../lib/content-export.ts";
function snapshot() {
  return {
    exportedAt: "2026-12-05T01:30:00+08:00",
    settings: {
      values: {
        welcomeTitle: "Come worship with us",
        phone: "+639926202638",
        aboutText:
          "Our congregation gathers for worship, Bible teaching and prayer in San Isidro Village.",
      },
      revision: 12,
      updated_at: "2026-12-04T08:00:00+00:00",
    },
    announcements: [
      {
        id: "50000000-0000-4000-8000-000000000001",
        title: "Church Family Prayer and Thanksgiving",
        body: "Gather on Wednesday at 6:00 PM for prayer, thanksgiving and encouragement from Scripture.",
        status: "draft",
        revision: 2,
      },
    ],
    events: [
      {
        id: "50000000-0000-4000-8000-000000000002",
        title: "Wednesday Prayer Meeting",
        starts_at: "2026-12-09T18:00:00+08:00",
        ends_at: "2026-12-09T19:15:00+08:00",
        recurrence: "weekly",
        recurrence_until: "2027-01-06",
        skipped_dates: ["2026-12-23"],
        status: "published",
        revision: 1,
      },
    ],
    sermons: [
      {
        id: "50000000-0000-4000-8000-000000000003",
        title: "The Book of Psalms",
        speaker: "BibleProject",
        passage: "Psalms 1–150",
        message_date: "2018-11-15",
        video_id: "dpny22k_7uk",
        status: "archived",
        revision: 1,
      },
    ],
  };
}
test("exports preserve private content, revisions, recurrence and calendar dates", () => {
  const original = snapshot(),
    result = JSON.parse(serializeContentExport(original));
  assert.equal(result.format, "fbcsi-content");
  assert.equal(result.version, 1);
  for (const key of ["settings", "announcements", "events", "sermons"])
    assert.deepEqual(result[key], original[key]);
  assert.equal(result.exportedAt, original.exportedAt);
});
test("empty collections are complete exports but missing settings fail", () => {
  const input = { ...snapshot(), announcements: [], events: [], sermons: [] };
  assert.deepEqual(JSON.parse(serializeContentExport(input)).events, []);
  assert.throws(
    () => serializeContentExport({ ...input, settings: null }),
    /unavailable/,
  );
});
test("collection limits reject incomplete exports instead of silently truncating", () => {
  for (const key of ["announcements", "events", "sermons"]) {
    const input = snapshot();
    input[key] = Array(1000).fill(input[key][0]);
    assert.doesNotThrow(() => serializeContentExport(input));
    input[key].push(input[key][0]);
    assert.throws(() => serializeContentExport(input), ContentExportLimitError);
  }
});
test("size limits count UTF-8 bytes and reject oversized files", () => {
  const input = snapshot();
  input.settings.values.aboutText = "教".repeat(6 * 1024 * 1024);
  assert.throws(() => serializeContentExport(input), ContentExportLimitError);
});
test("unrelated top-level fields never appear in the download", () => {
  const result = JSON.parse(
    serializeContentExport({
      ...snapshot(),
      accessToken: "private-session-value",
      databaseUrl: "private-connection-value",
    }),
  );
  assert.equal(Object.hasOwn(result, "accessToken"), false);
  assert.equal(Object.hasOwn(result, "databaseUrl"), false);
});

test("saved exports produce a summary without exposing private record contents", () => {
  const summary = inspectContentExport(serializeContentExport(snapshot()));
  assert.deepEqual(summary, {
    exportedAt: "2026-12-05T01:30:00+08:00",
    settingsRevision: 12,
    counts: {
      announcements: { total: 1, drafts: 1, archived: 0 },
      events: { total: 1, drafts: 0, archived: 0 },
      sermons: { total: 1, drafts: 0, archived: 1 },
    },
  });
  assert.equal(JSON.stringify(summary).includes("Church Family Prayer"), false);
});
test("empty exports and UTF-8 BOM files can be checked", () => {
  const text = serializeContentExport({
    ...snapshot(),
    announcements: [],
    events: [],
    sermons: [],
  });
  assert.equal(inspectContentExport("\uFEFF" + text).counts.events.total, 0);
});
test("malformed files, unrelated JSON and unsupported versions are rejected", () => {
  assert.throws(() => inspectContentExport("{broken"), /valid JSON/);
  for (const data of [null, [], {}, { format: "another-project" }])
    assert.throws(
      () => inspectContentExport(JSON.stringify(data)),
      /not a church content export/,
    );
  const data = JSON.parse(serializeContentExport(snapshot()));
  data.version = 2;
  assert.throws(() => inspectContentExport(JSON.stringify(data)), /version/);
});
test("export checks reject invalid dates, settings and missing collections", () => {
  const data = JSON.parse(serializeContentExport(snapshot()));
  for (const exportedAt of [
    "2026-02-31T18:00:00+08:00",
    "not-a-date",
    "2026-12-05",
  ])
    assert.throws(
      () => inspectContentExport(JSON.stringify({ ...data, exportedAt })),
      /export date/,
    );
  for (const settings of [
    null,
    [],
    { values: [], revision: 1 },
    { values: {}, revision: -1 },
    { values: {}, revision: "1" },
  ])
    assert.throws(
      () => inspectContentExport(JSON.stringify({ ...data, settings })),
      /settings/,
    );
  for (const key of ["announcements", "events", "sermons"]) {
    const changed = { ...data };
    delete changed[key];
    assert.throws(
      () => inspectContentExport(JSON.stringify(changed)),
      /collection/,
    );
  }
});
test("invalid and duplicate publication records cannot pass an export check", () => {
  const data = JSON.parse(serializeContentExport(snapshot()));
  for (const changes of [
    null,
    { id: "not-a-uuid" },
    { title: " " },
    { revision: 0 },
    { revision: "2" },
    { status: "cancelled" },
  ]) {
    const changed = structuredClone(data);
    changed.announcements[0] =
      changes === null ? null : { ...changed.announcements[0], ...changes };
    assert.throws(
      () => inspectContentExport(JSON.stringify(changed)),
      /invalid/,
    );
  }
  data.events.push({ ...data.events[0], id: data.events[0].id.toUpperCase() });
  assert.throws(() => inspectContentExport(JSON.stringify(data)), /duplicate/);
});
test("file checks enforce collection and UTF-8 byte limits", () => {
  const data = JSON.parse(serializeContentExport(snapshot()));
  data.sermons = Array(1001).fill(data.sermons[0]);
  assert.throws(() => inspectContentExport(JSON.stringify(data)), /limit/);
  assert.throws(
    () => inspectContentExport("教".repeat(6 * 1024 * 1024)),
    /16 MB/,
  );
});
