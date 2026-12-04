export const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export type ScheduleEntry = { day: typeof weekDays[number]; gathering: string; time: string };
export const maximumGatherings = 20;
export const fixedGatherings = [
  { day: "Sunday", gathering: "Worship Service", time: "09:30" },
  { day: "Wednesday", gathering: "Prayer Meeting", time: "18:00" },
] as const satisfies readonly ScheduleEntry[];

export function isFixedGathering(entry: ScheduleEntry): boolean {
  return fixedGatherings.some((fixed) => entry.day === fixed.day && entry.gathering === fixed.gathering && entry.time === fixed.time);
}

export const defaultWeeklySchedule: ScheduleEntry[] = [
  { day: "Sunday", gathering: "Sunday School", time: "08:30" },
  { ...fixedGatherings[0] },
  { ...fixedGatherings[1] },
  { day: "Thursday", gathering: "Saguin Prayer Meeting", time: "18:00" },
  { day: "Friday", gathering: "Outreach in San Jose", time: "" },
  { day: "Saturday", gathering: "Outreach in San Isidro, Bacolor", time: "09:00" },
];

export function validateWeeklySchedule(value: unknown): ScheduleEntry[] {
  if (!Array.isArray(value) || value.length < fixedGatherings.length || value.length > maximumGatherings) {
    throw new Error(`Add between ${fixedGatherings.length} and ${maximumGatherings} gatherings to the weekly schedule.`);
  }
  const entries: ScheduleEntry[] = value.map((entry, index) => {
    const error = `Check gathering ${index + 1}: choose a day, enter a name of up to 80 characters, and use a valid time or leave it blank.`;
    if (!entry || typeof entry !== "object" || typeof entry.day !== "string" ||
        !weekDays.includes(entry.day as ScheduleEntry["day"]) || typeof entry.gathering !== "string" ||
        !entry.gathering.trim() || entry.gathering.trim().length > 80 || typeof entry.time !== "string" ||
        (entry.time !== "" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time))) {
      throw new Error(error);
    }
    return { day: entry.day as ScheduleEntry["day"], gathering: entry.gathering.trim(), time: entry.time };
  });
  for (const fixed of fixedGatherings) {
    const matches = entries.filter((entry) => entry.day === fixed.day && entry.gathering === fixed.gathering);
    if (matches.length !== 1 || matches[0].time !== fixed.time) {
      throw new Error("Sunday Worship at 9:30 AM and Wednesday Prayer Meeting at 6:00 PM are fixed and cannot be changed or removed.");
    }
  }
  return entries;
}

export function scheduleFromForm(form: FormData): ScheduleEntry[] {
  const days = form.getAll("scheduleDay");
  const gatherings = form.getAll("scheduleGathering");
  const times = form.getAll("scheduleTime");
  if (days.length !== gatherings.length || days.length !== times.length) {
    throw new Error("The weekly schedule is incomplete. Reload the editor and try again.");
  }
  return validateWeeklySchedule(days.map((day, index) => ({ day, gathering: gatherings[index], time: times[index] })));
}

export function scheduleForDisplay(entries: ScheduleEntry[]) {
  return [...entries].sort((a, b) => weekDays.indexOf(a.day) - weekDays.indexOf(b.day) ||
    (a.time || "24:00").localeCompare(b.time || "24:00")).map(({ day, gathering, time }) => {
    const [hour, minute] = time.split(":");
    return {
      day,
      gathering,
      start: time ? { time, label: `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "AM" : "PM"}` } : null,
    };
  });
}
