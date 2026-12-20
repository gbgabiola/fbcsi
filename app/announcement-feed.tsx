import { FormattedText } from "./formatted-text";
import { VisibleUntil } from "./visible-until";
import {
  visibleAnnouncements,
  type PublicAnnouncement,
} from "../lib/announcement-fields";

export function AnnouncementFeed({
  items,
  now,
}: {
  items: PublicAnnouncement[];
  now: number;
}) {
  const visible = visibleAnnouncements(items, now);
  if (!visible.length) return null;
  const expiries = visible.map(({ expiresAt }) => expiresAt);
  const sectionExpiry = expiries.every(Boolean)
    ? new Date(
        Math.max(...expiries.map((expiry) => Date.parse(expiry!))),
      ).toISOString()
    : null;
  const date = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
    timeZone: "Asia/Manila",
  });
  return (
    <VisibleUntil until={sectionExpiry}>
      <section
        className="section wrap"
        id="announcements"
        aria-labelledby="announcements-title"
      >
        <h2 id="announcements-title">Church announcements</h2>
        <div className="announcement-list">
          {visible.map((item) => (
            <VisibleUntil key={item.id} until={item.expiresAt}>
              <article className="announcement-card">
                <time dateTime={item.publishedAt}>
                  {date.format(new Date(item.publishedAt))}
                </time>
                <h3>{item.title}</h3>
                <FormattedText>{item.body}</FormattedText>
              </article>
            </VisibleUntil>
          ))}
        </div>
      </section>
    </VisibleUntil>
  );
}
