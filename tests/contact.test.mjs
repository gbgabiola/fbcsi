import assert from "node:assert/strict";
import { test } from "node:test";
import { telephoneHref } from "../lib/contact.ts";

test("church telephone links retain digits and the international prefix", () => {
  assert.equal(telephoneHref("+63 992 620 2638"), "tel:+639926202638");
  assert.equal(telephoneHref("(0992) 620-2638"), "tel:09926202638");
  assert.equal(telephoneHref("+639926202638"), "tel:+639926202638");
});

test("empty or unusable phone numbers do not create a call link", () => {
  for (const phone of ["", " ", "+", "unavailable", "++639926202638"]) {
    assert.equal(telephoneHref(phone), undefined);
  }
});
