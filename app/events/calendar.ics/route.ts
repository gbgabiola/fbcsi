import { church } from "../../../lib/church";
import { publicEvents } from "../../../lib/events";
import { eventIdPattern, eventOccurrences } from "../../../lib/event-fields";
import { calendarDocument } from "../../../lib/event-calendar";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("event"),
    date = params.get("date");
  if (
    (id && !eventIdPattern.test(id)) ||
    (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) ||
    Boolean(id) !== Boolean(date)
  )
    return new Response("Choose a valid event and date.", {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  try {
    const events = await publicEvents();
    const occurrence = id
      ? eventOccurrences(events).find(
          (item) => item.id === id && item.occurrenceDate === date,
        )
      : undefined;
    if (id && !occurrence)
      return new Response("This event is not available.", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    return new Response(
      calendarDocument(
        id ? events.filter((event) => event.id === id) : events,
        church.url,
        occurrence,
      ),
      {
        headers: {
          "Content-Type": "text/calendar; charset=utf-8",
          "Content-Disposition": `attachment; filename="${id ? "fbcsi-event" : "fbcsi-events"}.ics"`,
          "Cache-Control": "public, max-age=60",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch {
    return new Response(
      "The church calendar is temporarily unavailable. Please try again later.",
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
