import assert from "node:assert/strict";
import { test } from "node:test";
import { isAdministrator } from "../lib/auth/authorization.ts";

test("only the verified assigned administrator is authorized", () => {
  const admin = { id: "assigned-admin", emailVerified: true };
  assert.equal(isAdministrator(admin, admin.id), true);
  assert.equal(
    isAdministrator({ ...admin, id: "another-user" }, admin.id),
    false,
  );
  assert.equal(
    isAdministrator({ ...admin, emailVerified: false }, admin.id),
    false,
  );
  assert.equal(isAdministrator({ id: admin.id }, admin.id), false);
  assert.equal(isAdministrator(null, admin.id), false);
  assert.equal(isAdministrator(admin, undefined), false);
});
