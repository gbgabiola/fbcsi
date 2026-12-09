import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { philippineDate } from "../../../../lib/sermon-fields";
import { requireAdministrator } from "../../require-administrator";
import { SermonForm } from "../sermon-form";
export const metadata: Metadata = {
  title: "New message",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function NewSermon() {
  await requireAdministrator();
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>New message</h1>
        <SermonForm
          sermon={{
            id: randomUUID(),
            title: "",
            speaker: "",
            passage: "",
            series: "",
            description: "",
            messageDate: philippineDate(),
            videoId: "",
            status: "draft",
            publishedAt: null,
            revision: 0,
          }}
        />
      </div>
    </main>
  );
}
