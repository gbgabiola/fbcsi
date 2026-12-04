export const eventStatuses = [
  "draft",
  "published",
  "cancelled",
  "archived",
] as const;
export type EventStatus = (typeof eventStatuses)[number];
export type ChurchEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  status: EventStatus;
  startsAt: string;
  endsAt: string;
  recurrence: "none" | "weekly";
  recurrenceUntil: string;
  skippedDates: string[];
  revision: number;
  updatedAt: string;
};
export type PublicEvent = Omit<ChurchEvent, "status"> & {
  status: "published" | "cancelled";
};
export type EventOccurrence = PublicEvent & {
  occurrenceDate: string;
  occurrenceStart: string;
  occurrenceEnd: string;
};
export const eventIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const day = 86400000;
export const calendarWindowDays = 90;

export function eventLocalTime(instant: string) {
  return instant
    ? new Date(Date.parse(instant) + 8 * 3600000).toISOString().slice(0, 16)
    : "";
}
function localInstant(value: string): number {
  const time = Date.parse(value + "+08:00");
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ||
    !Number.isFinite(time) ||
    eventLocalTime(new Date(time).toISOString()) !== value
  )
    throw new Error("Enter valid start and end dates in Philippine time.");
  return time;
}
function validDate(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value + "T00:00:00Z")) &&
    new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value
  );
}

export function validateEvent(form: FormData) {
  const text = (key: string) => {
    const value = form.get(key);
    if (typeof value !== "string")
      throw new Error("Check the event fields and try again.");
    return value.trim();
  };
  const id = text("id"),
    revisionText = text("revision"),
    title = text("title"),
    description = text("description"),
    location = text("location");
  const status = text("intent") as EventStatus;
  const recurrence = text("recurrence") as ChurchEvent["recurrence"];
  const revision = Number(revisionText);
  if (
    !eventIdPattern.test(id) ||
    !/^\d+$/.test(revisionText) ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  )
    throw new Error("Reload the editor before saving.");
  if (!title || title.length > 120)
    throw new Error("Enter an event title of up to 120 characters.");
  if (!description || description.length > 3000)
    throw new Error("Enter event details of up to 3,000 characters.");
  if (!location || location.length > 200)
    throw new Error("Enter a meeting location of up to 200 characters.");
  if (!eventStatuses.includes(status))
    throw new Error("Choose Save draft, Publish, Cancel event or Archive.");
  if (!["none", "weekly"].includes(recurrence))
    throw new Error("Choose a valid repeat option.");
  const start = localInstant(text("startsAt")),
    end = localInstant(text("endsAt"));
  if (end <= start || end > start + 7 * day)
    throw new Error("The end must follow the start and be within seven days.");
  const recurrenceUntil = text("recurrenceUntil");
  const skippedDates = [
    ...new Set(
      text("skippedDates")
        .split(/[\s,]+/)
        .filter(Boolean),
    ),
  ].sort();
  const firstDate = eventLocalTime(new Date(start).toISOString()).slice(0, 10);
  if (recurrence === "none" && (recurrenceUntil || skippedDates.length))
    throw new Error(
      "Clear the repeat-until date and skipped dates for a one-time event.",
    );
  if (recurrence === "weekly") {
    if (
      !validDate(recurrenceUntil) ||
      recurrenceUntil < firstDate ||
      Date.parse(recurrenceUntil) - Date.parse(firstDate) > 366 * day
    )
      throw new Error(
        "Choose a repeat-until date within one year of the first gathering.",
      );
    if (
      skippedDates.length > 53 ||
      skippedDates.some(
        (date) =>
          !validDate(date) ||
          date < firstDate ||
          date > recurrenceUntil ||
          (Date.parse(date) - Date.parse(firstDate)) % (7 * day) !== 0,
      )
    )
      throw new Error(
        "Skipped dates must match weekly gatherings within this series.",
      );
  }
  return {
    id,
    revision,
    title,
    description,
    location,
    status,
    startsAt: new Date(start).toISOString(),
    endsAt: new Date(end).toISOString(),
    recurrence,
    recurrenceUntil,
    skippedDates,
  };
}

export function eventOccurrences(
  events: PublicEvent[],
  now = Date.now(),
  horizon = now + calendarWindowDays * day,
): EventOccurrence[] {
  const result: EventOccurrence[] = [];
  for (const event of events) {
    if (event.status !== "published" && event.status !== "cancelled") continue;
    const originalStart = Date.parse(event.startsAt),
      duration = Date.parse(event.endsAt) - originalStart;
    if (
      !Number.isFinite(originalStart) ||
      !Number.isFinite(duration) ||
      duration <= 0
    )
      continue;
    const step = 7 * day;
    const first =
      event.recurrence === "weekly"
        ? Math.max(0, Math.floor((now - duration - originalStart) / step))
        : 0;
    for (let index = first; index < first + 55; index++) {
      if (event.recurrence === "none" && index > 0) break;
      const start =
        originalStart + (event.recurrence === "weekly" ? index * step : 0);
      if (start > horizon) break;
      const date = eventLocalTime(new Date(start).toISOString()).slice(0, 10);
      if (event.recurrence === "weekly" && date > event.recurrenceUntil) break;
      if (start + duration <= now || event.skippedDates.includes(date))
        continue;
      result.push({
        ...event,
        occurrenceDate: date,
        occurrenceStart: new Date(start).toISOString(),
        occurrenceEnd: new Date(start + duration).toISOString(),
      });
    }
  }
  return result.sort(
    (a, b) =>
      a.occurrenceStart.localeCompare(b.occurrenceStart) ||
      a.id.localeCompare(b.id),
  );
}
