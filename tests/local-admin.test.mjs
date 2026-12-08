import assert from "node:assert/strict";
import { test } from "node:test";
import { allowLocalAdmin } from "../lib/auth/local-admin.ts";
test("local administrator bypass requires explicit development opt-in and a loopback host", () => {
  const env = { NODE_ENV: "development", DEV_ADMIN_BYPASS: "true" };
  for (const host of ["localhost:3000", "127.0.0.1:3014", "[::1]:3000"])
    assert.equal(allowLocalAdmin(env, host), true);
  for (const host of [
    null,
    "example.com",
    "localhost.example.com",
    "192.168.1.5:3000",
  ])
    assert.equal(allowLocalAdmin(env, host), false);
  for (const change of [
    { NODE_ENV: "production" },
    { NODE_ENV: "test" },
    { VERCEL: "1" },
    { DEV_ADMIN_BYPASS: "false" },
    { DEV_ADMIN_BYPASS: undefined },
  ])
    assert.equal(
      allowLocalAdmin({ ...env, ...change }, "localhost:3000"),
      false,
    );
});
