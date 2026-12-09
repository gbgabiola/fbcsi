import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readEvent } from "../../../../lib/events";
import { requireAdministrator } from "../../require-administrator";
import { EventForm } from "../event-form";
export const metadata: Metadata = {
  title: "Edit event",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function EditEvent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdministrator();
  const { id } = await params;
  const event = await readEvent(id);
  if (!event) notFound();
  const { saved } = await searchParams;
  const notices: Record<string, string> = {
    draft: "Draft saved.",
    published: "Event published.",
    cancelled: "Cancellation published.",
    archived: "Event archived.",
  };
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Edit event</h1>
        <p>Status: {event.status}</p>
        <EventForm
          key={`${id}:${event.revision}`}
          event={event}
          notice={saved && Object.hasOwn(notices, saved) ? notices[saved] : ""}
        />
      </div>
    </main>
  );
}
