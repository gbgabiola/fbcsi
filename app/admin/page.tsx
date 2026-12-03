import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../lib/auth/server";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Church administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted") redirect("/sign-in");

  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Church administration</h1>
        <p>You are signed in as the site administrator.</p>
        <form className="sign-out" action={signOut}>
          <button className="secondary-button" type="submit">Sign out</button>
        </form>
      </div>
    </main>
  );
}
