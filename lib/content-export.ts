export const contentExportLimit = 1000;
export const contentExportByteLimit = 16 * 1024 * 1024;
export class ContentExportLimitError extends Error {}
export type ContentSnapshot = {
  exportedAt: string;
  settings: Record<string, unknown> | null;
  announcements: Record<string, unknown>[];
  events: Record<string, unknown>[];
  sermons: Record<string, unknown>[];
};
export function serializeContentExport(snapshot: ContentSnapshot) {
  if (!snapshot.settings) throw new Error("Church settings are unavailable.");
  for (const records of [
    snapshot.announcements,
    snapshot.events,
    snapshot.sermons,
  ]) {
    if (records.length > contentExportLimit)
      throw new ContentExportLimitError(
        "This collection exceeds the content export limit. Use a full database backup.",
      );
  }
  const body =
    JSON.stringify(
      {
        format: "fbcsi-content",
        version: 1,
        exportedAt: snapshot.exportedAt,
        settings: snapshot.settings,
        announcements: snapshot.announcements,
        events: snapshot.events,
        sermons: snapshot.sermons,
      },
      null,
      2,
    ) + "\n";
  if (new TextEncoder().encode(body).byteLength > contentExportByteLimit)
    throw new ContentExportLimitError(
      "This file exceeds the content export size limit. Use a full database backup.",
    );
  return body;
}
const collections = ["announcements", "events", "sermons"] as const;
type Collection = (typeof collections)[number];
export type ExportFileSummary = {
  exportedAt: string;
  settingsRevision: number;
  counts: Record<
    Collection,
    { total: number; drafts: number; archived: number }
  >;
};
function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
export function inspectContentExport(text: string): ExportFileSummary {
  if (new TextEncoder().encode(text).byteLength > contentExportByteLimit)
    throw new Error("Choose a content export file of 16 MB or less.");
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error(
      "This file is not valid JSON. Choose a downloaded church content export.",
    );
  }
  if (!object(data) || data.format !== "fbcsi-content")
    throw new Error("This is not a church content export.");
  if (data.version !== 1)
    throw new Error("This export version is not supported.");
  if (
    typeof data.exportedAt !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(
      data.exportedAt,
    ) ||
    !Number.isFinite(Date.parse(data.exportedAt))
  )
    throw new Error("The export date is missing or invalid.");
  const datePart = data.exportedAt.slice(0, 10);
  if (new Date(datePart + "T00:00:00Z").toISOString().slice(0, 10) !== datePart)
    throw new Error("The export date is missing or invalid.");
  if (
    !object(data.settings) ||
    !object(data.settings.values) ||
    !Number.isSafeInteger(data.settings.revision) ||
    Number(data.settings.revision) < 0
  )
    throw new Error("The export is missing valid church settings.");
  const counts = {} as ExportFileSummary["counts"];
  for (const key of collections) {
    const records = data[key];
    if (!Array.isArray(records) || records.length > contentExportLimit)
      throw new Error(
        "The " + key + " collection is missing or exceeds the export limit.",
      );
    const ids = new Set<string>();
    let drafts = 0,
      archived = 0;
    for (const item of records) {
      if (
        !object(item) ||
        typeof item.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          item.id,
        ) ||
        typeof item.title !== "string" ||
        !item.title.trim() ||
        !Number.isSafeInteger(item.revision) ||
        Number(item.revision) < 1
      )
        throw new Error(
          "The " + key + " collection contains an invalid record.",
        );
      const statuses =
        key === "events"
          ? ["draft", "published", "cancelled", "archived"]
          : ["draft", "published", "archived"];
      if (typeof item.status !== "string" || !statuses.includes(item.status))
        throw new Error(
          "The " + key + " collection contains an invalid publication status.",
        );
      const id = item.id.toLowerCase();
      if (ids.has(id))
        throw new Error(
          "The " + key + " collection contains duplicate records.",
        );
      ids.add(id);
      if (item.status === "draft") drafts++;
      if (item.status === "archived") archived++;
    }
    counts[key] = { total: records.length, drafts, archived };
  }
  return {
    exportedAt: data.exportedAt,
    settingsRevision: Number(data.settings.revision),
    counts,
  };
}
