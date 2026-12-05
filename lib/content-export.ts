export const contentExportLimit = 1000;
export const contentExportByteLimit = 16 * 1024 * 1024;
export class ContentExportLimitError extends Error {}
export type ContentSnapshot = {
  exportedAt: string;
  settings: Record<string, unknown> | null;
  announcements: Record<string, unknown>[];
  events: Record<string, unknown>[];
  sermons: Record<string, unknown>[];
};
export function serializeContentExport(snapshot: ContentSnapshot) {
  if (!snapshot.settings) throw new Error("Church settings are unavailable.");
  for (const records of [
    snapshot.announcements,
    snapshot.events,
    snapshot.sermons,
  ]) {
    if (records.length > contentExportLimit)
      throw new ContentExportLimitError(
        "This collection exceeds the content export limit. Use a full database backup.",
      );
  }
  const body =
    JSON.stringify(
      {
        format: "fbcsi-content",
        version: 1,
        exportedAt: snapshot.exportedAt,
        settings: snapshot.settings,
        announcements: snapshot.announcements,
        events: snapshot.events,
        sermons: snapshot.sermons,
      },
      null,
      2,
    ) + "\n";
  if (new TextEncoder().encode(body).byteLength > contentExportByteLimit)
    throw new ContentExportLimitError(
      "This file exceeds the content export size limit. Use a full database backup.",
    );
  return body;
}
// A single statement gives every collection the same database snapshot.
export const contentExportQuery = `
select jsonb_build_object(
 'exportedAt',current_timestamp,
 'settings',(select jsonb_build_object('values',"values",'revision',revision,'updated_at',updated_at) from public.church_settings where singleton=true),
 'announcements',(select coalesce(jsonb_agg(to_jsonb(r) order by r.id),'[]'::jsonb) from
   (select id,title,body,status,published_at,expires_at,revision,created_at,updated_at from public.announcements order by id limit 1001) r),
 'events',(select coalesce(jsonb_agg(to_jsonb(r) order by r.id),'[]'::jsonb) from
   (select id,title,description,location,status,starts_at,ends_at,recurrence,recurrence_until,skipped_dates,revision,created_at,updated_at from public.church_events order by id limit 1001) r),
 'sermons',(select coalesce(jsonb_agg(to_jsonb(r) order by r.id),'[]'::jsonb) from
   (select id,title,speaker,passage,series,description,message_date,video_id,status,published_at,revision,created_at,updated_at from public.sermons order by id limit 1001) r)
) as snapshot
`;
