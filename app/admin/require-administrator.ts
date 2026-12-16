import { cache } from "react";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../lib/auth/server";

// Cached per request so the layout and page share one session lookup.
export const requireAdministrator = cache(async () => {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted")
    redirect("/sign-in");
});
