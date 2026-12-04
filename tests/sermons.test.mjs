import assert from "node:assert/strict";
import { test } from "node:test";
import {
  philippineDate,
  sermonSearchTerm,
  validateSermon,
  youtubeVideoId,
  youtubeWatchUrl,
} from "../lib/sermon-fields.ts";

const now = Date.parse("2026-12-05T00:00:00Z");
const id = "5529d28a-e433-41f9-bb26-c3b96cf9d3bd";
const description =
  "Explore the design of the book of Psalms and its language of prayer, lament and praise. This Bible teaching resource introduces themes to consider when reading and studying the Psalms.";
function form(changes = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    id,
    revision: "0",
    title: " The Book of Psalms ",
    speaker: "BibleProject",
    passage: "Psalms 1–150",
    series: "How to Read the Bible",
    description,
    messageDate: "2018-11-15",
    videoUrl: "https://www.youtube.com/watch?v=dpny22k_7uk",
    intent: "draft",
    ...changes,
  }))
    data.set(key, value);
  return data;
}

test("sermon metadata retains detailed teaching information while trimming surrounding spaces", () => {
  const sermon = validateSermon(form(), now);
  assert.equal(sermon.title, "The Book of Psalms");
  assert.equal(sermon.speaker, "BibleProject");
  assert.equal(sermon.passage, "Psalms 1–150");
  assert.equal(sermon.series, "How to Read the Bible");
  assert.equal(sermon.description, description);
  assert.equal(sermon.videoId, "dpny22k_7uk");
  assert.equal(sermon.status, "draft");
});

test("supported YouTube links normalize to a video identifier without tracking or playlist parameters", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=dpny22k_7uk&si=church-sharing",
    "https://youtube.com/watch?v=dpny22k_7uk&list=PLstudy",
    "https://m.youtube.com/watch?v=dpny22k_7uk",
    "https://youtu.be/dpny22k_7uk?t=30",
    "https://www.youtube.com/embed/dpny22k_7uk",
    "https://www.youtube.com/shorts/dpny22k_7uk",
    "https://www.youtube.com/live/dpny22k_7uk",
    "https://www.youtube-nocookie.com/embed/dpny22k_7uk",
  ])
    assert.equal(youtubeVideoId(url), "dpny22k_7uk");
  assert.equal(
    youtubeWatchUrl("dpny22k_7uk"),
    "https://www.youtube.com/watch?v=dpny22k_7uk",
  );
  assert.equal(youtubeWatchUrl(""), "");
});

test("unapproved hosts, non-HTTPS URLs, credentials and non-video links are rejected", () => {
  for (const url of [
    "http://www.youtube.com/watch?v=dpny22k_7uk",
    "javascript:alert(1)",
    "https://www.youtube.com.evil.example/watch?v=dpny22k_7uk",
    "https://youtube.com@evil.example/watch?v=dpny22k_7uk",
    "https://guest@www.youtube.com/watch?v=dpny22k_7uk",
    "https://www.youtube.com:8443/watch?v=dpny22k_7uk",
    "https://www.youtube.com/playlist?list=PLstudy",
    "https://www.youtube.com/@bibleproject",
    "https://www.youtube.com/watch?v=dpny22k_7uk&v=j9phNEaPrv8",
    "https://youtu.be/dpny22k_7uk/another-path",
    "https://youtu.be/<script>",
    "not a video link",
  ])
    assert.throws(() => youtubeVideoId(url));
});

test("publication dates use the Philippine calendar day and future messages remain drafts", () => {
  assert.equal(
    philippineDate(Date.parse("2026-12-04T16:00:00Z")),
    "2026-12-05",
  );
  assert.doesNotThrow(() =>
    validateSermon(
      form({ intent: "published", messageDate: "2026-12-05" }),
      now,
    ),
  );
  assert.throws(
    () =>
      validateSermon(
        form({ intent: "published", messageDate: "2026-12-06" }),
        now,
      ),
    /Future messages can be saved as drafts/,
  );
  assert.doesNotThrow(() =>
    validateSermon(form({ messageDate: "2026-12-06" }), now),
  );
  for (const messageDate of [
    "2026-02-31",
    "2026-13-01",
    "2026-1-5",
    "0000-01-01",
    "2018-11-15T09:30",
    "2026-12-05+08:00",
  ])
    assert.throws(() => validateSermon(form({ messageDate }), now));
});

test("required metadata, lengths, statuses and revision values are enforced", () => {
  for (const change of [
    { title: " " },
    { speaker: "" },
    { passage: "" },
    { description: "" },
    { title: "a".repeat(161) },
    { speaker: "a".repeat(121) },
    { passage: "a".repeat(161) },
    { series: "a".repeat(121) },
    { description: "a".repeat(3001) },
    { videoUrl: "a".repeat(501) },
    { id: "invalid" },
    { revision: "" },
    { revision: "-1" },
    { revision: "1.5" },
    { revision: "99999999999999999999" },
    { intent: "delete" },
  ])
    assert.throws(() => validateSermon(form(change), now));
  const data = form();
  data.set("description", new Blob([description]), "psalms-study.txt");
  assert.throws(() => validateSermon(data, now));
  data.delete("description");
  assert.throws(() => validateSermon(data, now));
});

test("series is optional and search terms stay bounded without splitting Unicode characters", () => {
  assert.equal(validateSermon(form({ series: "" }), now).series, "");
  assert.equal(sermonSearchTerm("  Psalms  "), "Psalms");
  assert.equal(sermonSearchTerm(["Psalms"]), "");
  assert.equal(sermonSearchTerm("a".repeat(101)).length, 100);
  assert.equal(sermonSearchTerm("a".repeat(99) + "🙏"), "a".repeat(99) + "🙏");
});
