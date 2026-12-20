import { churchContentFields } from "./church-content";
import { defaultWeeklySchedule, type ScheduleEntry } from "./schedule";
import { church, churchContact } from "./church";
import { defaultFacebookPosts, type FacebookPostLink } from "./facebook-posts";

export const settingFields = [
  ...churchContentFields.map(([key, label]) => [key, label, ""] as const),
  ["village", "Village", church.village],
  ["street", "Street address", church.street],
  ["locality", "City", church.locality],
  ["region", "Province", church.region],
  ["map", "Map URL", church.map],
  ["phone", "Phone number", churchContact.phone?.label || ""],
  ["email", "Contact email", churchContact.email || ""],
  ["facebook", "Facebook URL", church.facebook],
  ["youtube", "YouTube URL", churchContact.youtube || ""],
  ["instagram", "Instagram URL", churchContact.instagram || ""],
  ["welcomeTitle", "Welcome heading", "Come worship with us"],
  [
    "welcomeText",
    "Welcome introduction",
    "Join Fundamental Baptist Church this Sunday for Bible teaching and worship.",
  ],
] as const;

export type SettingKey = (typeof settingFields)[number][0];
export type Settings = Record<SettingKey, string> & {
  weeklySchedule: ScheduleEntry[];
  facebookPosts: FacebookPostLink[];
};
export const defaultSettings: Settings = {
  ...(Object.fromEntries(
    settingFields.map(([key, , value]) => [key, value]),
  ) as Record<SettingKey, string>),
  weeklySchedule: defaultWeeklySchedule,
  facebookPosts: defaultFacebookPosts,
};
