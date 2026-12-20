import assert from "node:assert/strict";
import { test } from "node:test";
import {
  expiryToLocal,
  validateAnnouncement,
  visibleAnnouncements,
} from "../lib/announcement-fields.ts";

const now = Date.parse("2026-12-05T00:00:00Z");
const id = "67c8033f-7075-4dca-aa05-7491971e437e";
function form(values = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    id,
    revision: "0",
    title: " Sunday Worship and Fellowship ",
    body: " Join us for Sunday School at 8:30 AM and worship at 9:30 AM in San Isidro Village, San Fernando, Pampanga. Visitors and families are welcome. ",
    intent: "draft",
    expiresAt: "",
    ...values,
  }))
    data.set(key, value);
  return data;
}

test("announcement drafts validate and trim their public text", () => {
  assert.deepEqual(validateAnnouncement(form(), now), {
    id,
    revision: 0,
    title: "Sunday Worship and Fellowship",
    body: "Join us for Sunday School at 8:30 AM and worship at 9:30 AM in San Isidro Village, San Fernando, Pampanga. Visitors and families are welcome.",
    status: "draft",
    expiresAt: null,
  });
});

test("expiry converts Philippine time to UTC without depending on the server timezone", () => {
  const record = validateAnnouncement(
    form({ intent: "published", expiresAt: "2026-12-06T09:30" }),
    now,
  );
  assert.equal(record.expiresAt, "2026-12-06T01:30:00.000Z");
  assert.equal(expiryToLocal(record.expiresAt), "2026-12-06T09:30");
  assert.equal(expiryToLocal(null), "");
});

test("malformed dates, elapsed publication expiry and forged intents are rejected", () => {
  for (const expiresAt of [
    "2026-02-31T10:00",
    "2026-13-01T10:00",
    "2026-12-06T24:00",
    "2026-12-06",
    "2026-12-06T10:00+00:00",
  ]) {
    assert.throws(() => validateAnnouncement(form({ expiresAt }), now));
  }
  assert.throws(
    () =>
      validateAnnouncement(
        form({ intent: "published", expiresAt: "2026-12-05T08:00" }),
        now,
      ),
    /future expiry/,
  );
  assert.doesNotThrow(() =>
    validateAnnouncement(
      form({ intent: "archived", expiresAt: "2026-12-04T08:00" }),
      now,
    ),
  );
  assert.throws(() => validateAnnouncement(form({ intent: "delete" }), now));
});

test("missing, file-valued, oversized and malformed fields cannot reach persistence", () => {
  for (const fields of [
    { title: " " },
    { title: "a".repeat(121) },
    { body: "" },
    { body: "b".repeat(5001) },
    { id: "invalid" },
    { revision: "" },
    { revision: "-1" },
    { revision: "1.5" },
    { revision: "99999999999999999999" },
  ]) {
    assert.throws(() => validateAnnouncement(form(fields), now));
  }
  const data = form();
  data.set("body", new Blob(["text"]), "body.txt");
  assert.throws(() => validateAnnouncement(data, now));
  data.delete("body");
  assert.throws(() => validateAnnouncement(data, now));
});

test("expired announcements disappear at the exact boundary while future publications stay hidden", () => {
  const item = {
    id,
    title: "Wednesday Prayer Meeting",
    body: "Gather with us at 6:00 PM for prayer and encouragement. Please contact the church for directions or prayer concerns.",
    publishedAt: new Date(now - 1000).toISOString(),
    expiresAt: null,
  };
  const records = [
    item,
    { ...item, id: "expired", expiresAt: new Date(now).toISOString() },
    { ...item, id: "future", publishedAt: new Date(now + 1000).toISOString() },
    { ...item, id: "active", expiresAt: new Date(now + 1000).toISOString() },
  ];
  assert.deepEqual(
    visibleAnnouncements(records, now).map(({ id }) => id),
    [id, "active"],
  );
  assert.deepEqual(
    visibleAnnouncements(records, now + 1000).map(({ id }) => id),
    [id, "future"],
  );
});
