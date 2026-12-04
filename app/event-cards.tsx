"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EventOccurrence } from "../lib/event-fields";

export function EventCards({
  items,
  initialNow,
  headingLevel = 3,
}: {
  items: EventOccurrence[];
  initialNow: number;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const visible = items.filter((item) => Date.parse(item.occurrenceEnd) > now);
  if (!visible.length)
    return (
      <p>
        No upcoming events are published in this view. Please contact the church
        for schedule updates.
      </p>
    );
  const date = new Intl.DateTimeFormat("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });
  const time = new Intl.DateTimeFormat("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  });
  return (
    <div className="event-list">
      {visible.map((item) => (
        <article
          className="announcement-card event-card"
          key={`${item.id}-${item.occurrenceDate}`}
        >
          <p>
            <time dateTime={item.occurrenceStart}>
              {date.format(new Date(item.occurrenceStart))}
            </time>
          </p>
          <Heading className="event-title">{item.title}</Heading>
          {item.status === "cancelled" && (
            <p className="event-cancelled">
              <strong>Cancelled</strong>
            </p>
          )}
          <p>
            <time dateTime={item.occurrenceStart}>
              {time.format(new Date(item.occurrenceStart))}
            </time>{" "}
            –{" "}
            <time dateTime={item.occurrenceEnd}>
              {date.format(new Date(item.occurrenceEnd)) !==
              date.format(new Date(item.occurrenceStart))
                ? date.format(new Date(item.occurrenceEnd)) + ", "
                : ""}
              {time.format(new Date(item.occurrenceEnd))}
            </time>{" "}
            (Philippine time)
          </p>
          <p>{item.location}</p>
          <p className="announcement-body">{item.description}</p>
          {item.recurrence === "weekly" && <p>Part of a weekly series.</p>}
          <a
            className="text-link"
            href={`/events/calendar.ics?event=${item.id}&date=${item.occurrenceDate}`}
            download
          >
            {item.status === "cancelled"
              ? "Download cancellation"
              : "Add to calendar"}
          </a>
        </article>
      ))}
    </div>
  );
}
export function UpcomingEvents({
  items,
  initialNow,
  headingLevel = 3,
}: {
  items: EventOccurrence[];
  initialNow: number;
  headingLevel?: 2 | 3;
}) {
  if (!items.length) return null;
  return (
    <section
      className="section wrap"
      id="events"
      aria-labelledby="events-title"
    >
      <h2 id="events-title">Upcoming events</h2>
      <EventCards items={items} initialNow={initialNow} />
      <p>
        <Link className="text-link" href="/events">
          View the church calendar
        </Link>
      </p>
    </section>
  );
}
