import type { Metadata } from "next";
import Link from "next/link";
import { listEvents } from "../../../lib/events";
import { requireAdministrator } from "../require-administrator";
export const metadata: Metadata = {
  title: "Manage events",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function EventManagement({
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
  const filter = ["draft", "published", "cancelled", "archived"].includes(
    params.status || "",
  )
    ? params.status!
    : "all";
  let result;
  try {
    result = await listEvents(page, filter);
  } catch {
    result = null;
  }
  const format = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  });
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Events and calendar</h1>
        <div className="actions">
          <Link className="button" href="/admin/events/new">
            New event
          </Link>
          <Link href="/events">Public calendar</Link>
          <Link href="/admin/settings">Church settings</Link>
        </div>
        <form className="announcement-filter" method="get">
          <label htmlFor="event-status">Status</label>
          <select id="event-status" name="status" defaultValue={filter}>
            {["all", "draft", "published", "cancelled", "archived"].map(
              (status) => (
                <option key={status} value={status}>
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
            Events are temporarily unavailable. Try again later.
          </p>
        ) : (
          <>
            {!result.items.length && <p>No events match this view.</p>}
            <ul className="announcement-admin-list">
              {result.items.map((event) => (
                <li key={event.id}>
                  <h2>
                    <Link href={`/admin/events/${event.id}`}>
                      {event.title}
                    </Link>
                  </h2>
                  <p>
                    {event.status.charAt(0).toUpperCase() +
                      event.status.slice(1)}{" "}
                    · {format.format(new Date(event.startsAt))} (Philippine
                    time)
                    {event.recurrence === "weekly"
                      ? ` · Weekly through ${event.recurrenceUntil}`
                      : ""}
                  </p>
                  <p>{event.location}</p>
                </li>
              ))}
            </ul>
            <nav className="actions" aria-label="Manage event pages">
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
