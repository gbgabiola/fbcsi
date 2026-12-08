import { FormattedText } from "../../formatted-text";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicSermon } from "../../../lib/sermons";
import { church } from "../../../lib/church";
import { SermonVideo } from "../../sermon-video";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const sermon = await publicSermon(id);
  if (!sermon)
    return {
      title: "Message not found",
      robots: { index: false, follow: false },
    };
  return {
    title: sermon.title,
    description: sermon.description.slice(0, 160),
    alternates: { canonical: `/sermons/${sermon.id}` },
    openGraph: {
      type: "article",
      title: sermon.title,
      description: sermon.description.slice(0, 160),
      url: new URL(`/sermons/${sermon.id}`, church.url).href,
    },
  };
}
export default async function SermonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sermon = await publicSermon(id);
  if (!sermon) notFound();
  const format = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
    timeZone: "Asia/Manila",
  });
  return (
    <main id="main" className="wrap section sermon-detail">
      <p>
        <Link href="/sermons">Back to sermon library</Link>
      </p>
      <h1>{sermon.title}</h1>
      <p className="sermon-meta">
        {sermon.speaker} ·{" "}
        <time dateTime={sermon.messageDate}>
          {format.format(new Date(sermon.messageDate + "T00:00:00+08:00"))}
        </time>
      </p>
      <p>
        <strong>Bible passage:</strong> {sermon.passage}
      </p>
      {sermon.series && (
        <p>
          <strong>Series:</strong> {sermon.series}
        </p>
      )}
      <SermonVideo
        key={sermon.videoId}
        videoId={sermon.videoId}
        title={sermon.title}
      />
      <h2>About this message</h2>
      <FormattedText>{sermon.description}</FormattedText>
    </main>
  );
}
