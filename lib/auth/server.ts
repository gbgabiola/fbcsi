import { createNeonAuth } from "@neon/auth/next/server";
import { createSupabaseClient } from "../supabase/server";
import { getAdminAccess } from "../supabase/admin";

type OtpResult = Promise<{ data?: { user?: { id: string; emailVerified?: boolean } } | null; error: { code?: string; status?: number } | null }>;
type OtpMethods = {
  emailOtp: { sendVerificationOtp(input: { email: string; type: "sign-in" }): OtpResult };
  signIn: { emailOtp(input: { email: string; otp: string }): OtpResult };
};

export function neonEnabled() {
  return process.env.AUTH_PROVIDER === "neon";
}

export async function createAuthentication() {
  if (neonEnabled()) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    const adminId = process.env.NEON_ADMIN_USER_ID;
    if (!baseUrl || !secret || secret.length < 32 || !adminId) return null;
    // The SDK runtime exposes OTP endpoints, but 0.8.2 omits their server types.
    const auth = createNeonAuth({ baseUrl, cookies: { secret, sessionDataTtl: 1 } }) as ReturnType<typeof createNeonAuth> & OtpMethods;
    return {
      async access() {
        try {
          const { data, error } = await auth.getSession();
          if (error || !data?.user) return "signed-out";
          return data.user.id === adminId && data.user.emailVerified ? "granted" : "denied";
        } catch { return "signed-out"; }
      },
      async requestCode(email: string, captchaToken: string) {
        if (!(await verifyChallenge(captchaToken))) return { error: { code: "captcha_failed" } };
        return auth.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
      },
      async verifyCode(email: string, token: string, captchaToken: string) {
        if (!(await verifyChallenge(captchaToken))) return { error: { code: "captcha_failed" }, isAdministrator: false };
        const result = await auth.signIn.emailOtp({ email, otp: token });
        return { ...result, isAdministrator: !result.error && result.data?.user?.id === adminId && result.data.user.emailVerified === true };
      },
      async signOut() { return auth.signOut(); },
    };
  }
  const supabase = await createSupabaseClient();
  if (!supabase) return null;
  const options = (captchaToken: string) => process.env.TURNSTILE_SITE_KEY ? { captchaToken } : {};
  return {
    access: () => getAdminAccess(supabase),
    requestCode: (email: string, captchaToken: string) => supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, ...options(captchaToken) } }),
    async verifyCode(email: string, token: string, captchaToken: string) {
      const result = await supabase.auth.verifyOtp({ email, token, type: "email", options: options(captchaToken) });
      return { ...result, isAdministrator: !result.error && (await getAdminAccess(supabase)) === "granted" };
    },
    signOut: () => supabase.auth.signOut({ scope: "local" }),
  };
}

async function verifyChallenge(token: string) {
  if (!process.env.TURNSTILE_SITE_KEY) return true;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token || token.length > 2048) return false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    const result = await response.json();
    return response.ok && result.success === true && result.hostname === new URL(process.env.SITE_URL || "https://fbcsi.vercel.app").hostname;
  } catch { return false; }
}
