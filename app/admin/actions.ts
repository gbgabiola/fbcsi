"use server";

import { redirect } from "next/navigation";
import { createAuthentication } from "../../lib/auth/server";

export async function signOut() {
  const authentication = await createAuthentication();
  if (!authentication) redirect("/sign-in");

  const { error } = await authentication.signOut();
  const failed =
    error &&
    error.code !== "session_not_found" &&
    error.code !== "session_missing" &&
    (!("name" in error) || error.name !== "AuthSessionMissingError");
  redirect(failed ? "/sign-in?status=sign-out-error" : "/sign-in");
}
