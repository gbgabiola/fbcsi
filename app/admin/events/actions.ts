"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../../lib/auth/server";
import { settingsDatabase } from "../../../lib/settings";
import { validateEvent } from "../../../lib/event-fields";

export type EventState = { message: string };
export async function saveEvent(
  _state: EventState,
  form: FormData,
): Promise<EventState> {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted")
    return { message: "Administrator access is required." };
  let input;
  try {
    input = validateEvent(form);
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Check the event and try again.",
    };
  }
  const {
    id,
    title,
    description,
    location,
    status,
    startsAt,
    endsAt,
    recurrence,
    recurrenceUntil,
    skippedDates,
    revision,
  } = input;
  try {
    const sql = settingsDatabase();
    const rows =
      revision === 0
        ? await sql`insert into public.church_events (id,title,description,location,status,starts_at,ends_at,recurrence,recurrence_until,skipped_dates)
          values (${id}::uuid,${title},${description},${location},${status},${startsAt}::timestamptz,${endsAt}::timestamptz,${recurrence},${recurrenceUntil || null}::date,${JSON.stringify(skippedDates)}::jsonb)
          on conflict (id) do nothing returning revision`
        : await sql`update public.church_events set title=${title},description=${description},location=${location},status=${status},starts_at=${startsAt}::timestamptz,ends_at=${endsAt}::timestamptz,
          recurrence=${recurrence},recurrence_until=${recurrenceUntil || null}::date,skipped_dates=${JSON.stringify(skippedDates)}::jsonb,revision=revision+1,updated_at=now()
          where id=${id}::uuid and revision=${revision} returning revision`;
    if (!rows.length)
      return {
        message:
          "This event changed in another tab. Reload before saving again.",
      };
  } catch (error) {
    console.error("Event save failed", {
      type: error instanceof Error ? error.name : "unknown",
    });
    return {
      message:
        "The event could not be saved. Your edits are still here; try again later.",
    };
  }
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/events/calendar.ics");
  revalidatePath("/admin/events", "layout");
  redirect(`/admin/events/${id}?saved=${status}`);
}
