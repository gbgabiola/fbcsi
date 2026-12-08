export function allowLocalAdmin(
  environment: {
    NODE_ENV?: string;
    VERCEL?: string;
    DEV_ADMIN_BYPASS?: string;
  },
  host: string | null,
) {
  if (
    environment.NODE_ENV !== "development" ||
    environment.VERCEL ||
    environment.DEV_ADMIN_BYPASS !== "true" ||
    !host
  )
    return false;
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(
      new URL("http://" + host).hostname,
    );
  } catch {
    return false;
  }
}
