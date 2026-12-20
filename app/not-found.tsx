import type { Metadata } from "next";
import Link from "next/link";
import { church } from "../lib/church";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main" className="wrap section">
      <h1>Page not found</h1>
      <p>
        This address may have changed, or the page may no longer be available.
      </p>
      <div className="actions">
        <Link className="button" href="/">
          Return to homepage
        </Link>
        <a href={church.facebook}>Visit our Facebook page</a>
      </div>
    </main>
  );
}
