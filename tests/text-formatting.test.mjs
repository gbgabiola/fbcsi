import assert from "node:assert/strict";
import { test } from "node:test";
import { toggleTextFormat as toggle } from "../lib/text-formatting.ts";
test("inline formatting toggles without nesting duplicate markers", () => {
  for (const [before, after] of [
    ["**", "**"],
    ["_", "_"],
    ["[", "](https://example.com)"],
  ]) {
    let result = { text: "Gather for prayer", start: 0, end: 17 };
    for (let i = 0; i < 6; i++) {
      result = toggle(result.text, result.start, result.end, before, after);
      assert.equal(
        result.text,
        i % 2 === 0
          ? before + "Gather for prayer" + after
          : "Gather for prayer",
      );
    }
  }
});
test("formatting selected inner text removes surrounding marks", () => {
  assert.equal(
    toggle("**Sunday worship**", 2, 16, "**", "**").text,
    "Sunday worship",
  );
  assert.equal(
    toggle(
      "[Directions](https://maps.google.com)",
      1,
      11,
      "[",
      "](https://example.com)",
    ).text,
    "Directions",
  );
});
test("bold and italic combine without corrupting each other", () => {
  assert.equal(toggle("**Prayer**", 0, 10, "*", "*").text, "***Prayer***");
  assert.equal(toggle("***Prayer***", 0, 12, "*", "*").text, "**Prayer**");
  assert.equal(toggle("**Prayer**", 2, 8, "*", "*").text, "***Prayer***");
});
test("block controls toggle entire lines and replace existing block styles", () => {
  for (const prefix of ["## ", "- ", "1. ", "> "]) {
    let result = toggle(
      "Sunday worship\nWednesday prayer",
      0,
      31,
      prefix,
      "",
      true,
    );
    const again = toggle(
      result.text,
      result.start,
      result.end,
      prefix,
      "",
      true,
    );
    assert.equal(again.text, "Sunday worship\nWednesday prayer");
  }
  assert.equal(
    toggle("## Sunday worship", 4, 8, "- ", "", true).text,
    "- Sunday worship",
  );
  assert.equal(
    toggle("- Sunday worship", 3, 6, "> ", "", true).text,
    "> Sunday worship",
  );
});

test("underscore italics toggle independently of bold", () => {
  assert.equal(toggle("Prayer", 0, 6, "_", "_").text, "_Prayer_");
  assert.equal(toggle("_Prayer_", 0, 8, "_", "_").text, "Prayer");
  assert.equal(toggle("_Prayer_", 1, 7, "_", "_").text, "Prayer");
  assert.equal(toggle("**Prayer**", 0, 10, "_", "_").text, "_**Prayer**_");
  assert.equal(toggle("**Prayer**", 2, 8, "_", "_").text, "**_Prayer_**");
});
