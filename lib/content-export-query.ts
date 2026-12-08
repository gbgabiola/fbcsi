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
