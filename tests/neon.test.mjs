import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { test } from "node:test";
import { createAuthServer } from "@neon/auth/server";

test("Neon server SDK sends sign-in OTP requests and rejects an invalid code", async (t) => {
  const requests = [];
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    requests.push({ path: request.url, body: JSON.parse(body) });
    response.setHeader("Content-Type", "application/json");
    if (request.url === "/auth/email-otp/send-verification-otp") {
      response.end(JSON.stringify({ success: true }));
    } else {
      response.statusCode = 400;
      response.end(JSON.stringify({ code: "INVALID_OTP", message: "Invalid code" }));
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const writes = [];
  const auth = createAuthServer({
    baseUrl: `http://127.0.0.1:${server.address().port}/auth`,
    cookieSecret: "test-cookie-secret-at-least-32-characters",
    context: () => ({
      getCookies: () => "",
      setCookie: (...args) => { writes.push(args); },
      getHeader: () => null,
      getOrigin: () => "http://localhost:3013",
      getFramework: () => "nextjs",
    }),
    logLevel: "silent",
  });
  const email = "administrator@example.com";
  const sent = await auth.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
  assert.equal(sent.error, null);
  const verified = await auth.signIn.emailOtp({ email, otp: "000000" });
  assert.ok(verified.error);
  assert.equal(writes.length, 0);
  assert.deepEqual(requests, [
    { path: "/auth/email-otp/send-verification-otp", body: { email, type: "sign-in" } },
    { path: "/auth/sign-in/email-otp", body: { email, otp: "000000" } },
  ]);
});
