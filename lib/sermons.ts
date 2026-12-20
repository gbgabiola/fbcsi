import { cache } from "react";
import { unstable_cache } from "next/cache";
import { settingsDatabase } from "./settings";
import {
  sermonIdPattern,
  type Sermon,
  type PublicSermon,
} from "./sermon-fields";

type Row = {
  id: string;
  title: string;
  speaker: string;
  passage: string;
  series: string;
  description: string;
  message_date: string;
  video_id: string;
  status: Sermon["status"];
  published_at: string | null;
  revision: number;
};
function publicRecord(row: Omit<Row, "status" | "revision">): PublicSermon {
  return {
    id: row.id,
    title: row.title,
    speaker: row.speaker,
    passage: row.passage,
    series: row.series,
    description: row.description,
    messageDate: row.message_date,
    videoId: row.video_id,
    publishedAt: row.published_at
      ? new Date(row.published_at).toISOString()
      : null,
  };
}
function privateRecord(row: Row): Sermon {
  return {
    ...publicRecord(row),
    status: row.status,
    revision: Number(row.revision),
  };
}
export async function readSermon(id: string) {
  if (!sermonIdPattern.test(id)) return null;
  const sql = settingsDatabase();
  const rows =
    await sql`select id,title,speaker,passage,series,description,to_char(message_date, 'YYYY-MM-DD') as message_date,video_id,status,published_at,revision from public.sermons where id=${id}::uuid`;
  return rows[0] ? privateRecord(rows[0] as Row) : null;
}
export async function listAdminSermons(
  page: number,
  filter: string,
  query: string,
) {
  const sql = settingsDatabase();
  const rows =
    await sql`select id,title,speaker,passage,series,left(description,240) as description,to_char(message_date, 'YYYY-MM-DD') as message_date,video_id,status,published_at,revision from public.sermons
   where (${filter}='all' or status=${filter}) and (${query}='' or strpos(lower(title||' '||speaker||' '||passage||' '||series),lower(${query}))>0)
   order by updated_at desc,id desc limit 21 offset ${(page - 1) * 20}`;
  return {
    items: rows.slice(0, 20).map((row) => privateRecord(row as Row)),
    hasMore: rows.length > 20,
  };
}
async function queryPublicSermons(page: number, query: string) {
  if (!process.env.DATABASE_URL)
    return { items: [] as PublicSermon[], hasMore: false };
  const sql = settingsDatabase();
  const rows =
    await sql`select id,title,speaker,passage,series,left(description,240) as description,to_char(message_date, 'YYYY-MM-DD') as message_date,video_id,published_at from public.sermons
   where status='published' and message_date<=(now() at time zone 'Asia/Manila')::date and (${query}='' or strpos(lower(title||' '||speaker||' '||passage||' '||series),lower(${query}))>0)
   order by message_date desc,id desc limit 13 offset ${(page - 1) * 12}`;
  return {
    items: rows.slice(0, 12).map((row) => publicRecord(row as Row)),
    hasMore: rows.length > 12,
  };
}
export const latestSermons = unstable_cache(
  () => queryPublicSermons(1, ""),
  ["latest-sermons-v1"],
  { revalidate: 300, tags: ["sermon-library"] },
);
export async function listPublicSermons(page: number, query: string) {
  return page === 1 && !query
    ? latestSermons()
    : queryPublicSermons(page, query);
}
export const publicSermon = cache(
  async (id: string): Promise<PublicSermon | null> => {
    if (!process.env.DATABASE_URL || !sermonIdPattern.test(id)) return null;
    const sql = settingsDatabase();
    const rows =
      await sql`select id,title,speaker,passage,series,description,to_char(message_date, 'YYYY-MM-DD') as message_date,video_id,published_at from public.sermons where id=${id}::uuid and status='published' and message_date<=(now() at time zone 'Asia/Manila')::date`;
    return rows[0] ? publicRecord(rows[0] as Row) : null;
  },
);
export async function publicSermonSitemap() {
  if (!process.env.DATABASE_URL) return [];
  const sql = settingsDatabase();
  const rows =
    await sql`select id,updated_at from public.sermons where status='published' and message_date<=(now() at time zone 'Asia/Manila')::date order by message_date desc,id desc limit 1000`;
  return rows.map((row) => ({
    id: String(row.id),
    updatedAt: new Date(row.updated_at).toISOString(),
  }));
}
