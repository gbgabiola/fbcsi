import { contentExportQuery } from "../../../../lib/content-export-query";
import { createAuthentication } from "../../../../lib/auth/server";
import { settingsDatabase } from "../../../../lib/settings";
import {
  serializeContentExport,
  ContentExportLimitError,
  type ContentSnapshot,
} from "../../../../lib/content-export";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};
export async function POST(request: Request) {
  try {
    const authentication = await createAuthentication();
    if (!authentication || (await authentication.access()) !== "granted")
      return Response.json(
        { message: "Administrator access is required." },
        { status: 401, headers },
      );
    if (request.headers.get("origin") !== new URL(request.url).origin)
      return Response.json(
        { message: "Open the export page on this website and try again." },
        { status: 403, headers },
      );
    const sql = settingsDatabase();
    const rows = await sql.query(contentExportQuery);
    const body = serializeContentExport(rows[0].snapshot as ContentSnapshot);
    return new Response(body, {
      headers: {
        ...headers,
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="fbcsi-content.json"',
      },
    });
  } catch (error) {
    if (error instanceof ContentExportLimitError)
      return Response.json(
        { message: error.message },
        { status: 413, headers },
      );
    console.error("Content export failed", {
      type: error instanceof Error ? error.name : "unknown",
    });
    return Response.json(
      { message: "Content could not be exported. Try again later." },
      { status: 503, headers },
    );
  }
}
