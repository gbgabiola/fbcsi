"use client";
import { FormattedText } from "../../formatted-text";
import { FormattingTextarea } from "../formatting-textarea";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  youtubeVideoId,
  youtubeWatchUrl,
  type Sermon,
} from "../../../lib/sermon-fields";
import { SermonVideo } from "../../sermon-video";
import { useUnsavedChanges } from "../use-unsaved-changes";
import { saveSermon } from "./actions";
export function SermonForm({
  sermon,
  notice = "",
}: {
  sermon: Sermon;
  notice?: string;
}) {
  const initial = {
    title: sermon.title,
    speaker: sermon.speaker,
    passage: sermon.passage,
    series: sermon.series,
    description: sermon.description,
    messageDate: sermon.messageDate,
    videoUrl: youtubeWatchUrl(sermon.videoId),
  };
  const [draft, setDraft] = useState(initial);
  const [state, action, pending] = useActionState(saveSermon, { message: "" });
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useUnsavedChanges(dirty);
  let previewId = "";
  try {
    previewId = youtubeVideoId(draft.videoUrl);
  } catch {}
  return (
    <form
      action={action}
      className="admin-form"
      onReset={(event) => event.preventDefault()}
    >
      <input name="id" type="hidden" value={sermon.id} />
      <input name="revision" type="hidden" value={sermon.revision} />
      <p>
        Published messages appear in the sermon library. Drafts and archived
        messages remain private.
      </p>
      <fieldset className="settings-group" disabled={pending}>
        <legend>Message details</legend>
        {(
          [
            ["title", "Message title", 160],
            ["speaker", "Speaker", 120],
            ["passage", "Bible passage", 160],
            ["series", "Series (optional)", 120],
          ] as const
        ).map(([key, label, max]) => (
          <div className="settings-field" key={key}>
            <label htmlFor={`sermon-${key}`}>{label}</label>
            <input
              id={`sermon-${key}`}
              name={key}
              value={draft[key]}
              required={key !== "series"}
              maxLength={max}
              onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
            />
          </div>
        ))}
        <div className="settings-field">
          <label htmlFor="sermon-date">Message date</label>
          <input
            id="sermon-date"
            name="messageDate"
            type="date"
            required
            value={draft.messageDate}
            onChange={(e) =>
              setDraft({ ...draft, messageDate: e.target.value })
            }
          />
          <p>
            Use the date of the message in Philippine time. Future messages can
            be saved as drafts.
          </p>
        </div>
        <div className="settings-field">
          <label htmlFor="sermon-description">Message description</label>
          <FormattingTextarea
            id="sermon-description"
            name="description"
            rows={7}
            required
            maxLength={3000}
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
          />
        </div>
        <div className="settings-field">
          <label htmlFor="sermon-video">YouTube recording link</label>
          <input
            id="sermon-video"
            name="videoUrl"
            type="url"
            required
            maxLength={500}
            value={draft.videoUrl}
            onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value })}
          />
          <p>
            Use a direct HTTPS video link. Playlists and channel links are not
            supported.
          </p>
        </div>
      </fieldset>
      <details className="announcement-preview">
        <summary>Preview current edits</summary>
        <article className="announcement-card">
          <h2>{draft.title || "Message title"}</h2>
          <p>
            {draft.speaker} · {draft.passage}
          </p>
          {draft.series && <p>Series: {draft.series}</p>}
          {previewId && (
            <SermonVideo
              key={previewId}
              videoId={previewId}
              title={draft.title || "Message recording"}
            />
          )}
          <FormattedText>{draft.description}</FormattedText>
        </article>
      </details>
      <p role="status">
        {state.message || notice}
        {dirty ? " You have unsaved changes." : ""}
      </p>
      <div className="actions">
        <button
          className="secondary-button"
          type="submit"
          name="intent"
          value="draft"
          disabled={pending}
        >
          Save draft
        </button>
        <button
          className="button"
          type="submit"
          name="intent"
          value="published"
          disabled={pending}
        >
          {sermon.status === "published" ? "Publish changes" : "Publish"}
        </button>
        {sermon.revision > 0 && sermon.status !== "archived" && (
          <button
            className="secondary-button"
            type="submit"
            name="intent"
            value="archived"
            disabled={pending}
          >
            Archive
          </button>
        )}
        <Link href="/admin/sermons">Back to messages</Link>
      </div>
      {pending && <p role="status">Saving…</p>}
    </form>
  );
}
