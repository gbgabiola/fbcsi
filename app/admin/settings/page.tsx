import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../../lib/auth/server";
import { signOut } from "../actions";
import { readSettings } from "../../../lib/settings";
import { SettingsForm } from "../settings-form";

export const metadata: Metadata = {
  title: "Church settings",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted")
    redirect("/sign-in");

  let settings;
  try {
    settings = await readSettings();
  } catch {
    settings = null;
  }
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Church settings</h1>
        <p>
          Manage your public church information, contact details and weekly
          gatherings.
        </p>
        {!process.env.DATABASE_URL && process.env.NODE_ENV === "development" && <p role="status">Local preview: showing default church settings. Connect a test database to save changes.</p>}
        {settings ? (
          <SettingsForm {...settings} />
        ) : (
          <p role="alert">
            Church settings are temporarily unavailable. Try again later.
          </p>
        )}
        <form className="sign-out" action={signOut}>
          <button className="secondary-button" type="submit">
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}
