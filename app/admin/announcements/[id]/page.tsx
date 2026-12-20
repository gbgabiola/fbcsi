import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readAnnouncement } from "../../../../lib/announcements";
import { requireAdministrator } from "../../require-administrator";
import { AnnouncementForm } from "../announcement-form";

export const metadata: Metadata = {
  title: "Edit announcement",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function EditAnnouncementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdministrator();
  const { id } = await params;
  const announcement = await readAnnouncement(id);
  if (!announcement) notFound();
  const { saved } = await searchParams;
  const notices: Record<string, string> = {
    draft: "Draft saved.",
    published: "Announcement published.",
    archived: "Announcement archived.",
  };
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Edit announcement</h1>
        <p>Status: {announcement.status}</p>
        <AnnouncementForm
          key={`${id}:${announcement.revision}`}
          announcement={announcement}
          notice={saved && Object.hasOwn(notices, saved) ? notices[saved] : ""}
        />
      </div>
    </main>
  );
}
