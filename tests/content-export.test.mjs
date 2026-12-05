import assert from "node:assert/strict";
import { test } from "node:test";
import {
  serializeContentExport,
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
