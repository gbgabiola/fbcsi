import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../../lib/auth/server";
import { ExportFileCheck } from "./export-file-check";
import { ExportDownload } from "./export-download";
export const metadata: Metadata = {
  title: "Export church content",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function ExportPage() {
  const authentication = await createAuthentication();
  if (!authentication || (await authentication.access()) !== "granted")
    redirect("/sign-in");
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <h1>Export church content</h1>
        <p>
          Download church settings, announcements, calendar events and sermon
          information as a JSON file. The export includes drafts, archived items
          and recording links.
        </p>
        <p>
          Keep the file private because it includes unpublished content. Use
          this content export alongside full database backups; media files and
          administrator accounts are managed separately.
        </p>
        <ExportDownload />
        <ExportFileCheck />
        <p>
          <Link href="/admin/settings">Back to church settings</Link>
        </p>
      </div>
    </main>
  );
}
