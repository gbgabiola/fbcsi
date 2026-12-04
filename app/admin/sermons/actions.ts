"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../../lib/auth/server";
import { settingsDatabase } from "../../../lib/settings";
import { validateSermon } from "../../../lib/sermon-fields";
export type SermonState = { message: string };
export async function saveSermon(
  _state: SermonState,
  form: FormData,
): Promise<SermonState> {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted")
    return { message: "Administrator access is required." };
  let input;
  try {
    input = validateSermon(form);
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Check the message and try again.",
    };
  }
  const {
    id,
    title,
    speaker,
    passage,
    series,
    description,
    messageDate,
    videoId,
    status,
    revision,
  } = input;
  try {
    const sql = settingsDatabase();
    const rows =
      revision === 0
        ? await sql`insert into public.sermons(id,title,speaker,passage,series,description,message_date,video_id,status,published_at)
      values (${id}::uuid,${title},${speaker},${passage},${series},${description},${messageDate}::date,${videoId},${status},case when ${status}='published' then now() else null end)
      on conflict(id) do nothing returning revision`
        : await sql`update public.sermons set title=${title},speaker=${speaker},passage=${passage},series=${series},description=${description},message_date=${messageDate}::date,video_id=${videoId},status=${status},
      published_at=case when ${status}='published' then coalesce(published_at,now()) else published_at end,revision=revision+1,updated_at=now()
      where id=${id}::uuid and revision=${revision} returning revision`;
    if (!rows.length)
      return {
        message:
          "This message changed in another tab. Reload before saving again.",
      };
  } catch (error) {
    console.error("Sermon save failed", {
      type: error instanceof Error ? error.name : "unknown",
    });
    return {
      message:
        "The message could not be saved. Your edits are still here; try again later.",
    };
  }
  updateTag("sermon-library");
  revalidatePath("/");
  revalidatePath("/sermons");
  revalidatePath(`/sermons/${id}`);
  revalidatePath("/admin/sermons", "layout");
  redirect(`/admin/sermons/${id}?saved=${status}`);
}
