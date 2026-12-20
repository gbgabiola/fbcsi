import assert from "node:assert/strict";
import { test } from "node:test";
import { turnstileConfigured } from "../lib/auth/turnstile.ts";
const keys = { TURNSTILE_SITE_KEY: "site", TURNSTILE_SECRET_KEY: "secret" };
test("production sign-in requires both Turnstile keys", () => {
  assert.equal(
    turnstileConfigured({ VERCEL_ENV: "production", ...keys }),
    true,
  );
  assert.equal(turnstileConfigured({ VERCEL_ENV: "production" }), false);
  assert.equal(
    turnstileConfigured({
      VERCEL_ENV: "production",
      TURNSTILE_SITE_KEY: "site",
    }),
    false,
  );
  assert.equal(
    turnstileConfigured({
      VERCEL_ENV: "production",
      TURNSTILE_SECRET_KEY: "secret",
    }),
    false,
  );
});
test("previews and local development may omit Turnstile, but not half-configure it", () => {
  assert.equal(turnstileConfigured({ VERCEL_ENV: "preview" }), true);
  assert.equal(turnstileConfigured({}), true);
  assert.equal(turnstileConfigured(keys), true);
  assert.equal(turnstileConfigured({ TURNSTILE_SITE_KEY: "site" }), false);
});
