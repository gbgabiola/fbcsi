import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { requireAdministrator } from "../../require-administrator";
import { EventForm } from "../event-form";
export const metadata: Metadata = {
  title: "New event",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function NewEvent() {
  await requireAdministrator();
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>New event</h1>
        <EventForm
          event={{
            id: randomUUID(),
            title: "",
            description: "",
            location: "",
            status: "draft",
            startsAt: "",
            endsAt: "",
            recurrence: "none",
            recurrenceUntil: "",
            skippedDates: [],
            revision: 0,
            updatedAt: new Date().toISOString(),
          }}
        />
      </div>
    </main>
  );
}
