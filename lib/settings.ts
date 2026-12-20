import { fieldError } from "./field-error";
import { churchContentFields, churchContentFromForm } from "./church-content";
import { scheduleFromForm, validateWeeklySchedule } from "./schedule";
import { facebookPostsFromForm, validateFacebookPosts } from "./facebook-posts";
import { neon } from "@neondatabase/serverless";
import { unstable_cache } from "next/cache";
import {
  defaultSettings,
  settingFields,
  type Settings,
} from "./settings-fields";

export function settingsDatabase() {
  if (!process.env.DATABASE_URL)
    throw new Error("Settings database is not configured");
  return neon(process.env.DATABASE_URL);
}

export async function readSettings() {
  if (
    !process.env.DATABASE_URL &&
    process.env.NODE_ENV === "development" &&
    process.env.DEV_ADMIN_BYPASS === "true" &&
    !process.env.VERCEL
  )
    return { values: defaultSettings, revision: 0 };
  const sql = settingsDatabase();
  const rows =
    await sql`select "values", revision from public.church_settings where singleton = true`;
  if (!rows[0]) throw new Error("Settings have not been initialized");
  const values = { ...defaultSettings, ...rows[0].values } as Settings;
  values.weeklySchedule = validateWeeklySchedule(values.weeklySchedule);
  values.facebookPosts = validateFacebookPosts(values.facebookPosts);
  return { values, revision: Number(rows[0].revision) };
}

export const publicSettings = unstable_cache(
  async () => {
    if (!process.env.DATABASE_URL) return defaultSettings;
    return (await readSettings()).values;
  },
  ["church-settings-v4"],
  { revalidate: 300 },
);

export function validateSettings(form: FormData): Settings {
  const settings = { ...defaultSettings, ...churchContentFromForm(form) };
  for (const [key, label] of settingFields) {
    if (churchContentFields.some(([contentKey]) => contentKey === key))
      continue;
    const value = String(form.get(key) ?? "").trim();
    if (
      value.length > 500 ||
      (!value && !["youtube", "instagram", "phone", "email"].includes(key))
    )
      throw fieldError(
        label + " is required and must be at most 500 characters.",
        key,
      );
    if (value && ["map", "facebook", "youtube", "instagram"].includes(key)) {
      let url: URL;
      try {
        url = new URL(value);
      } catch {
        throw fieldError(label + " must be a valid HTTPS URL.", key);
      }
      const hosts: Record<string, string[]> = {
        map: [
          "maps.app.goo.gl",
          "maps.google.com",
          "google.com",
          "www.google.com",
        ],
        facebook: ["facebook.com", "www.facebook.com"],
        youtube: ["youtube.com", "www.youtube.com", "youtu.be"],
        instagram: ["instagram.com", "www.instagram.com"],
      };
      if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        !hosts[key].includes(url.hostname)
      )
        throw fieldError(label + " must use an approved HTTPS host.", key);
    }
    if (key === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      throw fieldError("Enter a valid contact email.", key);
    if (key === "phone" && value && !/^\+?[\d\s()-]{7,30}$/.test(value))
      throw fieldError("Enter a valid phone number.", key);
    settings[key] = value;
  }
  settings.weeklySchedule = scheduleFromForm(form);
  settings.facebookPosts = facebookPostsFromForm(form);
  return settings;
}
