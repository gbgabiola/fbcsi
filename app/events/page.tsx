import type { Metadata } from "next";
import Link from "next/link";
import { church } from "../../lib/church";
import { pageMetadata } from "../../lib/page-metadata";
import { publicEvents } from "../../lib/events";
import { eventOccurrences } from "../../lib/event-fields";
import { EventCards } from "../event-cards";

export const metadata: Metadata = pageMetadata({
  title: "Church events",
  description:
    "Upcoming gatherings and outreach at Fundamental Baptist Church in San Isidro, San Fernando, Pampanga.",
  path: "/events",
});
export const revalidate = 300;
export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.min(
    10000,
    Math.max(1, Number.parseInt(params.page || "1", 10) || 1),
  );
  const now = Date.now();
  const items = eventOccurrences(await publicEvents(), now);
  return (
    <main id="main" className="wrap section">
      <h1>Church events</h1>
      <p>
        Upcoming gatherings over the next 90 days. All times are Philippine
        time.
      </p>
      <div className="actions">
        <a className="button" href="/events/calendar.ics" download>
          Download calendar
        </a>
        <a
          href={new URL("/events/calendar.ics", church.url).href.replace(
            /^https?:/,
            "webcal:",
          )}
        >
          Subscribe to calendar
        </a>
        <Link href="/#weekly-schedule">Regular weekly schedule</Link>
      </div>
      <EventCards
        items={items.slice((page - 1) * 20, page * 20)}
        initialNow={now}
        headingLevel={2}
      />
      {(page > 1 || items.length > 20) && (
        <nav className="actions" aria-label="Event pages">
          {page > 1 && <Link href={`/events?page=${page - 1}`}>Previous</Link>}
          <span>Page {page}</span>
          {items.length > page * 20 && (
            <Link href={`/events?page=${page + 1}`}>Next</Link>
          )}
        </nav>
      )}
    </main>
  );
}
