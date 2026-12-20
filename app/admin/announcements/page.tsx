import type { Metadata } from "next";
import Link from "next/link";
import { listAnnouncements } from "../../../lib/announcements";
import { requireAdministrator } from "../require-administrator";

export const metadata: Metadata = {
  title: "Manage announcements",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  await requireAdministrator();
  const params = await searchParams;
  const page = Math.min(
    10000,
    Math.max(1, Number.parseInt(params.page || "1", 10) || 1),
  );
  const filter = ["draft", "published", "archived", "expired"].includes(
    params.status || "",
  )
    ? params.status!
    : "all";
  let result;
  try {
    result = await listAnnouncements(page, filter);
  } catch {
    result = null;
  }
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Announcements</h1>
        <div className="actions">
          <Link className="button" href="/admin/announcements/new">
            New announcement
          </Link>
          <Link href="/admin/settings">Church settings</Link>
        </div>
        <form className="announcement-filter" method="get">
          <label htmlFor="announcement-status">Status</label>
          <select id="announcement-status" name="status" defaultValue={filter}>
            {["all", "draft", "published", "expired", "archived"].map(
              (status) => (
                <option value={status} key={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ),
            )}
          </select>
          <button className="secondary-button" type="submit">
            Filter
          </button>
        </form>
        {!result ? (
          <p role="alert">
            Announcements are temporarily unavailable. Try again later.
          </p>
        ) : (
          <>
            {!result.items.length && <p>No announcements match this view.</p>}
            <ul className="announcement-admin-list">
              {result.items.map((item) => (
                <li key={item.id}>
                  <h2>
                    <Link href={`/admin/announcements/${item.id}`}>
                      {item.title}
                    </Link>
                  </h2>
                  <p>
                    {item.status === "published" &&
                    item.expiresAt &&
                    Date.parse(item.expiresAt) <= Date.now()
                      ? "Expired"
                      : item.status.charAt(0).toUpperCase() +
                        item.status.slice(1)}
                    {item.expiresAt
                      ? ` · Expires ${new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(new Date(item.expiresAt))} (Philippine time)`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
            <nav className="actions" aria-label="Announcement pages">
              {page > 1 && (
                <Link href={`?status=${filter}&page=${page - 1}`}>
                  Previous
                </Link>
              )}
              <span>Page {page}</span>
              {result.hasMore && (
                <Link href={`?status=${filter}&page=${page + 1}`}>Next</Link>
              )}
            </nav>
          </>
        )}
      </div>
    </main>
  );
}
