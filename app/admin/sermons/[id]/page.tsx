import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readSermon } from "../../../../lib/sermons";
import { requireAdministrator } from "../../require-administrator";
import { SermonForm } from "../sermon-form";
export const metadata: Metadata = {
  title: "Edit message",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function EditSermon({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdministrator();
  const { id } = await params;
  const sermon = await readSermon(id);
  if (!sermon) notFound();
  const { saved } = await searchParams;
  const notices: Record<string, string> = {
    draft: "Draft saved.",
    published: "Message published.",
    archived: "Message archived.",
  };
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Edit message</h1>
        <p>Status: {sermon.status}</p>
        <SermonForm
          key={`${id}:${sermon.revision}`}
          sermon={sermon}
          notice={saved && Object.hasOwn(notices, saved) ? notices[saved] : ""}
        />
      </div>
    </main>
  );
}
