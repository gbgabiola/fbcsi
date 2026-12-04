import { redirect } from "next/navigation";
import { createAuthentication } from "../../../lib/auth/server";

export async function requireAnnouncementAdministrator() {
  const authentication = await createAuthentication();
  if (!authentication || await authentication.access() !== "granted") redirect("/sign-in");
}
