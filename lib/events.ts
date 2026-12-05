import { unstable_cache } from "next/cache";
import { settingsDatabase } from "./settings";
import {
  eventIdPattern,
  type ChurchEvent,
  type PublicEvent,
} from "./event-fields";

type Row = {
  id: string;
  title: string;
  description: string;
  location: string;
  status: ChurchEvent["status"];
  starts_at: string;
  ends_at: string;
  recurrence: ChurchEvent["recurrence"];
  recurrence_until: string | null;
  skipped_dates: string[];
  revision: number;
  updated_at: string;
};
function summary(row: Omit<Row, "description" | "skipped_dates">) {
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    status: row.status,
    startsAt: new Date(row.starts_at).toISOString(),
    endsAt: new Date(row.ends_at).toISOString(),
    recurrence: row.recurrence,
    recurrenceUntil: row.recurrence_until || "",
    revision: Number(row.revision),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}
function record(row: Row): ChurchEvent {
  return {
    ...summary(row),
    description: row.description,
    skippedDates: row.skipped_dates,
  };
}
export async function readEvent(id: string) {
  if (!eventIdPattern.test(id)) return null;
  const sql = settingsDatabase();
  const rows =
    await sql`select id,title,description,location,status,starts_at,ends_at,recurrence,to_char(recurrence_until, 'YYYY-MM-DD') as recurrence_until,skipped_dates,revision,updated_at from public.church_events where id=${id}::uuid`;
  return rows[0] ? record(rows[0] as Row) : null;
}
export async function listEvents(page: number, filter: string) {
  const sql = settingsDatabase();
  const rows =
    await sql`select id,title,location,status,starts_at,ends_at,recurrence,to_char(recurrence_until, 'YYYY-MM-DD') as recurrence_until,revision,updated_at from public.church_events
    where (${filter}='all' or status=${filter}) order by updated_at desc,id desc limit 21 offset ${(page - 1) * 20}`;
  return {
    items: rows
      .slice(0, 20)
      .map((row) => summary(row as Omit<Row, "description" | "skipped_dates">)),
    hasMore: rows.length > 20,
  };
}
export const publicEvents = unstable_cache(
  async (): Promise<PublicEvent[]> => {
    if (!process.env.DATABASE_URL) return [];
    const sql = settingsDatabase();
    const horizon = new Date(Date.now() + 90 * 86400000).toISOString();
    const rows =
      await sql`select id,title,description,location,status,starts_at,ends_at,recurrence,to_char(recurrence_until, 'YYYY-MM-DD') as recurrence_until,skipped_dates,revision,updated_at from public.church_events
    where status in ('published','cancelled') and starts_at<=${horizon}::timestamptz
      and (ends_at>now() or (recurrence='weekly' and ((recurrence_until + (starts_at at time zone 'Asia/Manila')::time) at time zone 'Asia/Manila') + (ends_at-starts_at)>now()))
    order by starts_at,id limit 200`;
    return rows.map((row) => record(row as Row) as PublicEvent);
  },
  ["public-events-v2"],
  { revalidate: 300 },
);
