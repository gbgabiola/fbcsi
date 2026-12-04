export const sermonStatuses = ["draft", "published", "archived"] as const;
export type SermonStatus = (typeof sermonStatuses)[number];
export type Sermon = {
  id: string;
  title: string;
  speaker: string;
  passage: string;
  series: string;
  description: string;
  messageDate: string;
  videoId: string;
  status: SermonStatus;
  publishedAt: string | null;
  revision: number;
};
export type PublicSermon = Omit<Sermon, "status" | "revision">;
export const sermonIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const youtubeIdPattern = /^[A-Za-z0-9_-]{11}$/;
export function philippineDate(now = Date.now()) {
  return new Date(now + 8 * 3600000).toISOString().slice(0, 10);
}
export function youtubeWatchUrl(id: string) {
  return youtubeIdPattern.test(id)
    ? `https://www.youtube.com/watch?v=${id}`
    : "";
}
export function youtubeVideoId(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a direct HTTPS YouTube video link.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port)
    throw new Error("Enter a direct HTTPS YouTube video link.");
  let id = "";
  if (url.hostname === "youtu.be")
    id = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || "";
  if (
    ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)
  ) {
    if (url.pathname === "/watch" && url.searchParams.getAll("v").length === 1)
      id = url.searchParams.get("v") || "";
    else
      id =
        url.pathname.match(
          /^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/,
        )?.[1] || "";
  }
  if (url.hostname === "www.youtube-nocookie.com")
    id = url.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || "";
  if (!youtubeIdPattern.test(id))
    throw new Error(
      "Use a direct YouTube video link, not a playlist or channel link.",
    );
  return id;
}
export function sermonSearchTerm(value: unknown) {
  return typeof value === "string"
    ? Array.from(value.trim()).slice(0, 100).join("")
    : "";
}
export function validateSermon(form: FormData, now = Date.now()) {
  const text = (key: string) => {
    const value = form.get(key);
    if (typeof value !== "string")
      throw new Error("Check the message fields and try again.");
    return value.trim();
  };
  const id = text("id"),
    revisionText = text("revision"),
    title = text("title"),
    speaker = text("speaker"),
    passage = text("passage"),
    series = text("series"),
    description = text("description"),
    messageDate = text("messageDate"),
    videoUrl = text("videoUrl");
  const revision = Number(revisionText),
    status = text("intent") as SermonStatus;
  if (
    !sermonIdPattern.test(id) ||
    !/^\d+$/.test(revisionText) ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  )
    throw new Error("Reload the editor before saving.");
  for (const [label, value, limit] of [
    ["title", title, 160],
    ["speaker", speaker, 120],
    ["Bible passage", passage, 160],
    ["description", description, 3000],
  ] as const) {
    if (!value || value.length > limit)
      throw new Error(
        `Enter a ${label} of up to ${limit.toLocaleString("en")} characters.`,
      );
  }
  if (series.length > 120)
    throw new Error("Keep the series name within 120 characters.");
  if (!sermonStatuses.includes(status))
    throw new Error("Choose Save draft, Publish or Archive.");
  const date = Date.parse(messageDate + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(messageDate) ||
    messageDate.startsWith("0000") ||
    !Number.isFinite(date) ||
    new Date(date).toISOString().slice(0, 10) !== messageDate
  )
    throw new Error("Enter a valid message date.");
  if (status === "published" && messageDate > philippineDate(now))
    throw new Error(
      "Use today's date or an earlier date before publishing. Future messages can be saved as drafts.",
    );
  if (videoUrl.length > 500)
    throw new Error(
      "Enter a direct YouTube video link of up to 500 characters.",
    );
  return {
    id,
    revision,
    title,
    speaker,
    passage,
    series,
    description,
    messageDate,
    videoId: youtubeVideoId(videoUrl),
    status,
  };
}
