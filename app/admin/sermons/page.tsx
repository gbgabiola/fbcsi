import type { Metadata } from "next";
import Link from "next/link";
import { listAdminSermons } from "../../../lib/sermons";
import { sermonSearchTerm } from "../../../lib/sermon-fields";
import { requireAdministrator } from "../require-administrator";
export const metadata: Metadata = {
  title: "Manage sermons",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function SermonManagement({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdministrator();
  const params = await searchParams;
  const query = sermonSearchTerm(params.q);
  const filter = ["draft", "published", "archived"].includes(
    params.status || "",
  )
    ? params.status!
    : "all";
  const page = Math.min(
    10000,
    Math.max(1, Number.parseInt(params.page || "1", 10) || 1),
  );
  let result;
  try {
    result = await listAdminSermons(page, filter, query);
  } catch {
    result = null;
  }
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Sermon library</h1>
        <div className="actions">
          <Link className="button" href="/admin/sermons/new">
            New message
          </Link>
          <Link href="/sermons">Public library</Link>
          <Link href="/admin/settings">Church settings</Link>
        </div>
        <form className="admin-form" method="get">
          <div className="settings-field">
            <label htmlFor="admin-sermon-search">Search messages</label>
            <input
              id="admin-sermon-search"
              name="q"
              type="search"
              maxLength={100}
              defaultValue={query}
            />
          </div>
          <div className="announcement-filter">
            <label htmlFor="sermon-status">Status</label>
            <select id="sermon-status" name="status" defaultValue={filter}>
              {["all", "draft", "published", "archived"].map((status) => (
                <option value={status} key={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
            <button className="secondary-button" type="submit">
              Filter
            </button>
          </div>
        </form>
        {!result ? (
          <p role="alert">
            Messages are temporarily unavailable. Try again later.
          </p>
        ) : (
          <>
            {!result.items.length && <p>No messages match this view.</p>}
            <ul className="announcement-admin-list">
              {result.items.map((item) => (
                <li key={item.id}>
                  <h2>
                    <Link href={`/admin/sermons/${item.id}`}>{item.title}</Link>
                  </h2>
                  <p>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}{" "}
                    · {item.messageDate} · {item.speaker}
                  </p>
                  <p>
                    {item.passage}
                    {item.series ? ` · Series: ${item.series}` : ""}
                  </p>
                </li>
              ))}
            </ul>
            <nav className="actions" aria-label="Manage sermon pages">
              {page > 1 && (
                <Link
                  href={`?q=${encodeURIComponent(query)}&status=${filter}&page=${page - 1}`}
                >
                  Previous
                </Link>
              )}
              <span>Page {page}</span>
              {result.hasMore && (
                <Link
                  href={`?q=${encodeURIComponent(query)}&status=${filter}&page=${page + 1}`}
                >
                  Next
                </Link>
              )}
            </nav>
          </>
        )}
      </div>
    </main>
  );
}
