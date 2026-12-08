"use client";
import { FormattedText } from "./formatted-text";

import { useEffect, useState } from "react";
import { visibleAnnouncements, type PublicAnnouncement } from "../lib/announcement-fields";

export function AnnouncementFeed({ items, initialNow }: { items: PublicAnnouncement[]; initialNow: number }) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function tick() {
      const time = Date.now();
      setNow(time);
      const future = items.map((item) => item.expiresAt ? Date.parse(item.expiresAt) : 0).filter((expiry) => expiry > time);
      if (future.length) timer = setTimeout(tick, Math.min(Math.min(...future) - time + 50, 2147483647));
    }
    tick();
    return () => { if (timer) clearTimeout(timer); };
  }, [items]);
  const visible = visibleAnnouncements(items, now);
  if (!visible.length) return null;
  return (
    <section className="section wrap" id="announcements" aria-labelledby="announcements-title">
      <h2 id="announcements-title">Church announcements</h2>
      <div className="announcement-list">
        {visible.map((item) => (
          <article className="announcement-card" key={item.id}>
            <time dateTime={item.publishedAt}>{new Intl.DateTimeFormat("en-PH", { dateStyle: "long", timeZone: "Asia/Manila" }).format(new Date(item.publishedAt))}</time>
            <h3>{item.title}</h3>
            <FormattedText>{item.body}</FormattedText>
          </article>
        ))}
      </div>
    </section>
  );
}
