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
      response.end(
        JSON.stringify({ code: "INVALID_OTP", message: "Invalid code" }),
      );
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
      setCookie: (...args) => {
        writes.push(args);
      },
      getHeader: () => null,
      getOrigin: () => "http://localhost:3013",
      getFramework: () => "nextjs",
    }),
    logLevel: "silent",
  });
  const email = "administrator@example.com";
  const sent = await auth.emailOtp.sendVerificationOtp({
    email,
    type: "sign-in",
  });
  assert.equal(sent.error, null);
  const verified = await auth.signIn.emailOtp({ email, otp: "000000" });
  assert.ok(verified.error);
  assert.equal(writes.length, 0);
  assert.deepEqual(requests, [
    {
      path: "/auth/email-otp/send-verification-otp",
      body: { email, type: "sign-in" },
    },
    { path: "/auth/sign-in/email-otp", body: { email, otp: "000000" } },
  ]);
});

test("Neon OTP returns the verified user before new cookies reach request headers", async (t) => {
  const user = {
    id: "test-admin",
    email: "administrator@example.com",
    emailVerified: true,
    name: "Administrator",
  };
  const server = createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    if (request.url === "/auth/get-session") {
      response.end(JSON.stringify(null));
      return;
    }
    response.setHeader(
      "Set-Cookie",
      "__Secure-neon-auth.session_token=fixture-session; HttpOnly; Secure; Path=/",
    );
    response.end(JSON.stringify({ token: "fixture-session", user }));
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
      setCookie: (...args) => {
        writes.push(args);
      },
      getHeader: () => null,
      getOrigin: () => "http://localhost:3013",
      getFramework: () => "nextjs",
    }),
    logLevel: "silent",
  });
  const result = await auth.signIn.emailOtp({
    email: user.email,
    otp: "123456",
  });
  assert.equal(result.error, null);
  assert.equal(result.data.user.id, user.id);
  assert.equal(result.data.user.emailVerified, true);
  assert.ok(
    writes.some(([name]) => name === "__Secure-neon-auth.session_token"),
  );
  const session = await auth.getSession();
  assert.equal(session.data, null);
});
