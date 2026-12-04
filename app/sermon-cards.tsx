import Link from "next/link";
import type { PublicSermon } from "../lib/sermon-fields";

export function SermonCards({
  items,
  headingLevel = 3,
}: {
  items: PublicSermon[];
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const format = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
    timeZone: "Asia/Manila",
  });
  return (
    <div className="sermon-list">
      {items.map((item) => (
        <article className="announcement-card sermon-card" key={item.id}>
          <time dateTime={item.messageDate}>
            {format.format(new Date(item.messageDate + "T00:00:00+08:00"))}
          </time>
          <Heading className="sermon-title">
            <Link href={`/sermons/${item.id}`}>{item.title}</Link>
          </Heading>
          <p className="sermon-meta">
            {item.speaker} · {item.passage}
          </p>
          {item.series && <p>Series: {item.series}</p>}
          <p>
            {item.description}
            {item.description.length >= 240 ? "…" : ""}
          </p>
          <Link className="text-link" href={`/sermons/${item.id}`}>
            Read and watch
          </Link>
        </article>
      ))}
    </div>
  );
}
export function RecentSermons({ items }: { items: PublicSermon[] }) {
  if (!items.length) return null;
  return (
    <section
      className="section wrap"
      id="sermons"
      aria-labelledby="sermons-title"
    >
      <h2 id="sermons-title">Recent messages</h2>
      <SermonCards items={items} />
      <p>
        <Link className="text-link" href="/sermons">
          Browse the sermon library
        </Link>
      </p>
    </section>
  );
}
