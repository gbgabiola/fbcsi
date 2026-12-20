export const announcementStatuses = ["draft", "published", "archived"] as const;
export type AnnouncementStatus = (typeof announcementStatuses)[number];
export type PublicAnnouncement = {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  expiresAt: string | null;
};
export type Announcement = Omit<PublicAnnouncement, "publishedAt"> & {
  status: AnnouncementStatus;
  publishedAt: string | null;
  revision: number;
};
export const announcementIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function expiryToLocal(instant: string | null): string {
  return instant
    ? new Date(Date.parse(instant) + 8 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 16)
    : "";
}

export function validateAnnouncement(form: FormData, now = Date.now()) {
  const text = (key: string) => {
    const value = form.get(key);
    if (typeof value !== "string")
      throw new Error("Check the announcement fields and try again.");
    return value.trim();
  };
  const id = text("id");
  const revisionText = text("revision");
  const revision = Number(revisionText);
  const title = text("title");
  const body = text("body");
  const status = text("intent") as AnnouncementStatus;
  const expiry = text("expiresAt");
  if (
    !announcementIdPattern.test(id) ||
    !/^\d+$/.test(revisionText) ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  )
    throw new Error("Reload the editor before saving.");
  if (!title || title.length > 120)
    throw new Error("Enter a title of up to 120 characters.");
  if (!body || body.length > 5000)
    throw new Error("Enter announcement text of up to 5,000 characters.");
  if (!announcementStatuses.includes(status))
    throw new Error("Choose Save draft, Publish or Archive.");
  let expiresAt: string | null = null;
  if (expiry) {
    const time = Date.parse(expiry + "+08:00");
    if (
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(expiry) ||
      !Number.isFinite(time) ||
      expiryToLocal(new Date(time).toISOString()) !== expiry
    )
      throw new Error("Enter a valid expiry date and time in Philippine time.");
    if (status === "published" && time <= now)
      throw new Error(
        "Set a future expiry time or leave it blank before publishing.",
      );
    expiresAt = new Date(time).toISOString();
  }
  return { id, revision, title, body, status, expiresAt };
}

export function visibleAnnouncements(
  items: PublicAnnouncement[],
  now = Date.now(),
) {
  return items.filter(
    (item) =>
      Date.parse(item.publishedAt) <= now &&
      (!item.expiresAt || Date.parse(item.expiresAt) > now),
  );
}
