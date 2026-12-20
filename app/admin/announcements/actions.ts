"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../../lib/auth/server";
import { settingsDatabase } from "../../../lib/settings";
import { validateAnnouncement } from "../../../lib/announcement-fields";

export type AnnouncementState = { message: string };
export async function saveAnnouncement(
  _state: AnnouncementState,
  form: FormData,
): Promise<AnnouncementState> {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted")
    return { message: "Administrator access is required." };
  let input;
  try {
    input = validateAnnouncement(form);
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Check the announcement and try again.",
    };
  }
  const { id, title, body, status, revision, expiresAt } = input;
  try {
    const sql = settingsDatabase();
    const rows =
      revision === 0
        ? await sql`insert into public.announcements (id, title, body, status, published_at, expires_at)
          values (${id}::uuid, ${title}, ${body}, ${status}, case when ${status} = 'published' then now() else null end, ${expiresAt}::timestamptz)
          on conflict (id) do nothing returning revision`
        : await sql`update public.announcements set title = ${title}, body = ${body}, status = ${status}, expires_at = ${expiresAt}::timestamptz,
          published_at = case when ${status} = 'published' then coalesce(published_at, now()) else published_at end,
          revision = revision + 1, updated_at = now() where id = ${id}::uuid and revision = ${revision} returning revision`;
    if (!rows.length)
      return {
        message:
          "This announcement changed in another tab. Reload before saving again.",
      };
  } catch (error) {
    console.error("Announcement save failed", {
      type: error instanceof Error ? error.name : "unknown",
    });
    return {
      message:
        "The announcement could not be saved. Your edits are still here; try again later.",
    };
  }
  revalidatePath("/");
  revalidatePath("/admin/announcements", "layout");
  redirect(`/admin/announcements/${id}?saved=${status}`);
}
