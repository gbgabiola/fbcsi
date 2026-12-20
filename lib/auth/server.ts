import { headers } from "next/headers";
import { allowLocalAdmin } from "./local-admin";
import { isAdministrator } from "./authorization";
import { turnstileConfigured } from "./turnstile";
import { createNeonAuth } from "@neon/auth/next/server";

type OtpResult = Promise<{
  data?: { user?: { id: string; emailVerified?: boolean } } | null;
  error: { code?: string; status?: number } | null;
}>;
type OtpMethods = {
  emailOtp: {
    sendVerificationOtp(input: { email: string; type: "sign-in" }): OtpResult;
  };
  signIn: { emailOtp(input: { email: string; otp: string }): OtpResult };
};

export async function createAuthentication() {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.DEV_ADMIN_BYPASS === "true" &&
    !process.env.VERCEL &&
    allowLocalAdmin(process.env, (await headers()).get("host"))
  ) {
    return {
      async access() {
        return "granted";
      },
      async requestCode(_email: string, _token: string) {
        return { error: { code: "local_development", status: 400 } };
      },
      async verifyCode(_email: string, _code: string, _token: string) {
        return {
          error: { code: "local_development", status: 400 },
          isAdministrator: false,
        };
      },
      async signOut() {
        return { error: null };
      },
    };
  }
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  const adminId = process.env.NEON_ADMIN_USER_ID;
  if (
    !baseUrl ||
    !secret ||
    secret.length < 32 ||
    !adminId ||
    !turnstileConfigured({
      VERCEL_ENV: process.env.VERCEL_ENV,
      TURNSTILE_SITE_KEY: process.env.TURNSTILE_SITE_KEY,
      TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    })
  )
    return null;
  // The SDK runtime exposes OTP endpoints, but 0.8.2 omits their server types.
  const auth = createNeonAuth({
    baseUrl,
    cookies: { secret, sessionDataTtl: 1 },
  }) as ReturnType<typeof createNeonAuth> & OtpMethods;
  return {
    async access() {
      try {
        const { data, error } = await auth.getSession();
        if (error || !data?.user) return "signed-out";
        return isAdministrator(data.user, adminId) ? "granted" : "denied";
      } catch {
        return "signed-out";
      }
    },
    async requestCode(email: string, captchaToken: string) {
      if (!(await verifyChallenge(captchaToken)))
        return { error: { code: "captcha_failed" } };
      return auth.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
    },
    async verifyCode(email: string, token: string, captchaToken: string) {
      if (!(await verifyChallenge(captchaToken)))
        return { error: { code: "captcha_failed" }, isAdministrator: false };
      const result = await auth.signIn.emailOtp({ email, otp: token });
      return {
        ...result,
        isAdministrator:
          !result.error && isAdministrator(result.data?.user, adminId),
      };
    },
    async signOut() {
      return auth.signOut();
    },
  };
}

async function verifyChallenge(token: string) {
  if (!process.env.TURNSTILE_SITE_KEY) return true;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token || token.length > 2048) return false;
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      },
    );
    const result = await response.json();
    return (
      response.ok &&
      result.success === true &&
      result.hostname ===
        new URL(process.env.SITE_URL || "https://fbcsi.vercel.app").hostname
    );
  } catch {
    return false;
  }
}
