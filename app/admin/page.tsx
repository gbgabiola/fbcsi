import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../lib/auth/server";
import { signOut } from "./actions";
import { readSettings } from "../../lib/settings";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Church administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted") redirect("/sign-in");

  let settings;
  try { settings = await readSettings(); } catch { settings = null; }
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Church administration</h1>
        <p>You are signed in as the site administrator.</p>
        <p><Link href="/admin/announcements">Manage announcements</Link></p>
        <p><Link href="/admin/events">Manage events and calendar</Link></p>
        <p><Link href="/admin/sermons">Manage sermon library</Link></p>
        <p><Link href="/admin/export">Export church content</Link></p>
        <h2>Church settings</h2>
        {settings ? <SettingsForm {...settings} /> : <p role="alert">Church settings are temporarily unavailable. Try again later.</p>}
        <form className="sign-out" action={signOut}>
          <button className="secondary-button" type="submit">Sign out</button>
        </form>
      </div>
    </main>
  );
}
