import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { requireAdministrator } from "../../require-administrator";
import { AnnouncementForm } from "../announcement-form";

export const metadata: Metadata = {
  title: "New announcement",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function NewAnnouncementPage() {
  await requireAdministrator();
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>New announcement</h1>
        <AnnouncementForm
          announcement={{
            id: randomUUID(),
            title: "",
            body: "",
            status: "draft",
            publishedAt: null,
            expiresAt: null,
            revision: 0,
          }}
        />
      </div>
    </main>
  );
}
