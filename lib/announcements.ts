import { unstable_cache } from "next/cache";
import { settingsDatabase } from "./settings";
import {
  announcementIdPattern,
  type Announcement,
  type PublicAnnouncement,
} from "./announcement-fields";

type Row = {
  id: string;
  title: string;
  body: string;
  status: Announcement["status"];
  published_at: string | null;
  expires_at: string | null;
  revision: number;
};
function toSummary(row: Omit<Row, "body">) {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    revision: Number(row.revision),
    publishedAt: row.published_at
      ? new Date(row.published_at).toISOString()
      : null,
    expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
  };
}

function toAnnouncement(row: Row): Announcement {
  return { ...toSummary(row), body: row.body };
}

export async function readAnnouncement(id: string) {
  if (!announcementIdPattern.test(id)) return null;
  const sql = settingsDatabase();
  const rows =
    await sql`select id, title, body, status, published_at, expires_at, revision from public.announcements where id = ${id}::uuid`;
  return rows[0] ? toAnnouncement(rows[0] as Row) : null;
}

export async function listAnnouncements(page: number, filter: string) {
  const sql = settingsDatabase();
  const rows =
    await sql`select id, title, status, published_at, expires_at, revision from public.announcements
    where (${filter} = 'all' or (status = ${filter} and (${filter} <> 'published' or expires_at is null or expires_at > now())) or (${filter} = 'expired' and status = 'published' and expires_at <= now()))
    order by updated_at desc, id desc limit 21 offset ${(page - 1) * 20}`;
  return {
    items: rows.slice(0, 20).map((row) => toSummary(row as Omit<Row, "body">)),
    hasMore: rows.length > 20,
  };
}

export const publicAnnouncements = unstable_cache(
  async (): Promise<PublicAnnouncement[]> => {
    if (!process.env.DATABASE_URL) return [];
    const sql = settingsDatabase();
    const rows =
      await sql`select id, title, body, published_at, expires_at from public.announcements
    where status = 'published' and published_at <= now() and (expires_at is null or expires_at > now())
    order by published_at desc, id desc limit 6`;
    return rows.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      body: String(row.body),
      publishedAt: new Date(row.published_at).toISOString(),
      expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
    }));
  },
  ["public-announcements-v1"],
  { revalidate: 60 },
);
