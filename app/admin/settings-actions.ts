"use server";

import { revalidatePath } from "next/cache";
import { createAuthentication } from "../../lib/auth/server";
import { settingsDatabase, validateSettings } from "../../lib/settings";

export type SettingsState = { message: string; saved: boolean; revision?: number };

export async function saveSettings(_state: SettingsState, form: FormData): Promise<SettingsState> {
  const authentication = await createAuthentication();
  if (!authentication || await authentication.access() !== "granted") return { message: "Administrator access is required.", saved: false };
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === "development") return { message: "Local preview: connect a test database to save changes.", saved: false };
  let values;
  try { values = validateSettings(form); } catch (error) {
    return { message: error instanceof Error ? error.message : "Check the settings and try again.", saved: false };
  }
  let nextRevision: number;
  try {
    const revision = Number(form.get("revision"));
    if (!Number.isSafeInteger(revision) || revision < 0) throw new Error("Reload the editor and try again.");
    const sql = settingsDatabase();
    const result = await sql`update public.church_settings set "values" = ${JSON.stringify(values)}::jsonb, revision = revision + 1, updated_at = now() where singleton = true and revision = ${revision} returning revision`;
    if (!result.length) return { message: "These settings changed in another tab. Reload before saving again.", saved: false };
    nextRevision = Number(result[0].revision);
  } catch (error) {
    console.error("Church settings save failed", { type: error instanceof Error ? error.name : "unknown" });
    return { message: "Settings could not be saved. Reload the editor and try again.", saved: false };
  }
  revalidatePath("/", "layout");
  return { message: "Settings published.", saved: true, revision: nextRevision };
}
