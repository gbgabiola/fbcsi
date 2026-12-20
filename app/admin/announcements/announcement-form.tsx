"use client";
import { FormattedText } from "../../formatted-text";
import { FormattingTextarea } from "../formatting-textarea";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  expiryToLocal,
  type Announcement,
} from "../../../lib/announcement-fields";
import { useUnsavedChanges } from "../use-unsaved-changes";
import { saveAnnouncement } from "./actions";

export function AnnouncementForm({
  announcement,
  notice = "",
}: {
  announcement: Announcement;
  notice?: string;
}) {
  const initial = {
    title: announcement.title,
    body: announcement.body,
    expiresAt: expiryToLocal(announcement.expiresAt),
  };
  const [draft, setDraft] = useState(initial);
  const [state, action, pending] = useActionState(saveAnnouncement, {
    message: "",
  });
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useUnsavedChanges(dirty);
  return (
    <form
      action={action}
      className="admin-form"
      onReset={(event) => event.preventDefault()}
    >
      <input type="hidden" name="id" value={announcement.id} />
      <input type="hidden" name="revision" value={announcement.revision} />
      <p>
        Home shows the six most recent active announcements. Saving as a draft
        removes an announcement from the public site.
      </p>
      <fieldset className="settings-group" disabled={pending}>
        <legend>Announcement details</legend>
        <div className="settings-field">
          <label htmlFor="announcement-title">Title</label>
          <input
            id="announcement-title"
            name="title"
            value={draft.title}
            maxLength={120}
            required
            onChange={(event) =>
              setDraft({ ...draft, title: event.target.value })
            }
          />
        </div>
        <div className="settings-field">
          <label htmlFor="announcement-body">Announcement text</label>
          <FormattingTextarea
            id="announcement-body"
            name="body"
            value={draft.body}
            rows={8}
            maxLength={5000}
            required
            onChange={(event) =>
              setDraft({ ...draft, body: event.target.value })
            }
          />
        </div>
        <div className="settings-field">
          <label htmlFor="announcement-expiry">
            Expiry date and time (optional)
          </label>
          <input
            id="announcement-expiry"
            name="expiresAt"
            type="datetime-local"
            value={draft.expiresAt}
            aria-describedby="expiry-help"
            onChange={(event) =>
              setDraft({ ...draft, expiresAt: event.target.value })
            }
          />
          <p id="expiry-help">
            Philippine time (UTC+8). Leave blank to keep it visible until
            archived or saved as a draft.
          </p>
        </div>
      </fieldset>
      <details className="announcement-preview">
        <summary>Preview current edits</summary>
        <article className="announcement-card">
          <h2>{draft.title || "Announcement title"}</h2>
          <FormattedText>
            {draft.body || "Your announcement text will appear here."}
          </FormattedText>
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
          {announcement.status === "published" ? "Publish changes" : "Publish"}
        </button>
        {announcement.revision > 0 && announcement.status !== "archived" && (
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
        <Link href="/admin/announcements">Back to announcements</Link>
      </div>
      {pending && <p role="status">Saving…</p>}
    </form>
  );
}
