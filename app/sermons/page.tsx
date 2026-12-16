import type { Metadata } from "next";
import Link from "next/link";
import { listPublicSermons } from "../../lib/sermons";
import { sermonSearchTerm } from "../../lib/sermon-fields";
import { SermonCards } from "../sermon-cards";
import { pageMetadata } from "../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({
  title: "Sermons and Bible teaching",
  description:
    "Browse church messages by title, speaker, Bible passage or series.",
  path: "/sermons",
});
export default async function SermonLibrary({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = sermonSearchTerm(params.q);
  const page = Math.min(
    10000,
    Math.max(1, Number.parseInt(params.page || "1", 10) || 1),
  );
  const result = await listPublicSermons(page, query);
  return (
    <main id="main" className="wrap section">
      <h1>Sermons and Bible teaching</h1>
      <p>Find a message to watch, study and share.</p>
      <form className="sermon-search" method="get" role="search">
        <label htmlFor="sermon-search">
          Search by title, speaker, Bible passage or series
        </label>
        <div className="sermon-search-controls">
          <input
            id="sermon-search"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={100}
          />
          <button className="button" type="submit">
            Search
          </button>
        </div>
      </form>
      {result.items.length ? (
        <SermonCards items={result.items} headingLevel={2} />
      ) : (
        <p>
          {query
            ? "No messages match this search."
            : "Messages will appear here as the church publishes recordings."}
        </p>
      )}
      {query && (
        <p>
          <Link href="/sermons">View all messages</Link>
        </p>
      )}
      {(page > 1 || result.hasMore) && (
        <nav className="actions" aria-label="Sermon pages">
          {page > 1 && (
            <Link
              href={`/sermons?q=${encodeURIComponent(query)}&page=${page - 1}`}
            >
              Previous
            </Link>
          )}
          <span>Page {page}</span>
          {result.hasMore && (
            <Link
              href={`/sermons?q=${encodeURIComponent(query)}&page=${page + 1}`}
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
