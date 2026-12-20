type TurnstileEnvironment = {
  VERCEL_ENV?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
};

/** Production sign-in must never run without a configured security check. */
export function turnstileConfigured(environment: TurnstileEnvironment) {
  if (environment.TURNSTILE_SITE_KEY && environment.TURNSTILE_SECRET_KEY)
    return true;
  return (
    environment.VERCEL_ENV !== "production" && !environment.TURNSTILE_SITE_KEY
  );
}
