import assert from "node:assert/strict";
import { test } from "node:test";
import { churchContentFromForm } from "../lib/church-content.ts";
test("older settings forms and empty optional content remain compatible", () => {
  assert.deepEqual(churchContentFromForm(new FormData()), {
    aboutText: "",
    ministriesText: "",
    statementOfFaith: "",
  });
});
test("church content retains paragraphs and trims only surrounding whitespace", () => {
  const form = new FormData();
  form.set(
    "aboutText",
    "  Our congregation gathers in San Isidro Village for worship, Bible teaching and prayer.\n\nVisitors and families are welcome.  ",
  );
  form.set(
    "ministriesText",
    "  Sunday School begins at 8:30 AM. Contact the church for outreach meeting points. ",
  );
  form.set(
    "statementOfFaith",
    " We believe the Bible is God’s Word and the authority for faith and practice. ",
  );
  const result = churchContentFromForm(form);
  assert.ok(result.aboutText.startsWith("Our congregation"));
  assert.ok(result.aboutText.includes("\n\nVisitors"));
  assert.equal(
    result.ministriesText,
    "Sunday School begins at 8:30 AM. Contact the church for outreach meeting points.",
  );
  assert.equal(
    result.statementOfFaith,
    "We believe the Bible is God’s Word and the authority for faith and practice.",
  );
});
test("long content is bounded and file inputs cannot become public text", () => {
  for (const key of ["aboutText", "ministriesText", "statementOfFaith"]) {
    const form = new FormData();
    form.set(key, "a".repeat(5000));
    assert.equal(churchContentFromForm(form)[key].length, 5000);
    form.set(key, "a".repeat(5001));
    assert.throws(() => churchContentFromForm(form), /5,000/);
    form.set(key, new File(["Church information"], "church.txt"));
    assert.throws(() => churchContentFromForm(form), /plain text/);
  }
});
test("clearing content removes it without retaining the former statement", () => {
  const form = new FormData();
  form.set("statementOfFaith", "  \n ");
  assert.equal(churchContentFromForm(form).statementOfFaith, "");
});
test("church content errors name the field to correct", () => {
  const form = new FormData();
  form.set("ministriesText", "x".repeat(5001));
  assert.throws(
    () => churchContentFromForm(form),
    (error) => error.field === "ministriesText",
  );
});
