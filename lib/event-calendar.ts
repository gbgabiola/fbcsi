import type { EventOccurrence, PublicEvent } from "./event-fields";

function escapeText(value: string) {
  return value
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}
export function foldCalendarLine(line: string) {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "",
    length = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      lines.push(current);
      current = " ";
      length = 1;
    }
    current += character;
    length += size;
  }
  lines.push(current);
  return lines.join("\r\n");
}
const stamp = (value: string) =>
  new Date(value)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

export function calendarDocument(
  events: PublicEvent[],
  origin: string,
  occurrence?: EventOccurrence,
) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Fundamental Baptist Church San Isidro//Church Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Fundamental Baptist Church - San Isidro",
  ];
  for (const event of events) {
    if (!["published", "cancelled"].includes(event.status)) continue;
    const single = occurrence?.id === event.id ? occurrence : null;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}${single && event.recurrence === "weekly" ? "-" + single.occurrenceDate : ""}@fbcsi`,
      `DTSTAMP:${stamp(event.updatedAt)}`,
      `LAST-MODIFIED:${stamp(event.updatedAt)}`,
      `SEQUENCE:${event.revision}`,
      `DTSTART:${stamp(single?.occurrenceStart || event.startsAt)}`,
      `DTEND:${stamp(single?.occurrenceEnd || event.endsAt)}`,
      `SUMMARY:${escapeText(event.title)}`,
      `DESCRIPTION:${escapeText(event.description)}`,
      `LOCATION:${escapeText(event.location)}`,
      `URL:${new URL("/events", origin).href}`,
      `STATUS:${event.status === "cancelled" ? "CANCELLED" : "CONFIRMED"}`,
    );
    if (!single && event.recurrence === "weekly") {
      lines.push(
        `RRULE:FREQ=WEEKLY;UNTIL=${stamp(event.recurrenceUntil + "T23:59:59+08:00")}`,
      );
      if (event.skippedDates.length) {
        const localTime = new Date(Date.parse(event.startsAt) + 8 * 3600000)
          .toISOString()
          .slice(11, 19);
        lines.push(
          `EXDATE:${event.skippedDates.map((date) => stamp(date + "T" + localTime + "+08:00")).join(",")}`,
        );
      }
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldCalendarLine).join("\r\n") + "\r\n";
}
