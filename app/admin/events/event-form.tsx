"use client";
import { FormattedText } from "../../formatted-text";
import { FormattingTextarea } from "../formatting-textarea";

import { useActionState, useState } from "react";
import Link from "next/link";
import { eventLocalTime, type ChurchEvent } from "../../../lib/event-fields";
import { useUnsavedChanges } from "../use-unsaved-changes";
import { saveEvent } from "./actions";

export function EventForm({
  event,
  notice = "",
}: {
  event: ChurchEvent;
  notice?: string;
}) {
  const initial = {
    title: event.title,
    description: event.description,
    location: event.location,
    startsAt: eventLocalTime(event.startsAt),
    endsAt: eventLocalTime(event.endsAt),
    recurrence: event.recurrence,
    recurrenceUntil: event.recurrenceUntil,
    skippedDates: event.skippedDates.join("\n"),
  };
  const [draft, setDraft] = useState(initial);
  const [state, action, pending] = useActionState(saveEvent, { message: "" });
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useUnsavedChanges(dirty);
  return (
    <form
      action={action}
      className="admin-form"
      onReset={(e) => e.preventDefault()}
    >
      <input type="hidden" name="id" value={event.id} />
      <input type="hidden" name="revision" value={event.revision} />
      <p>
        Use church settings for the regular weekly schedule. Add dated events or
        recurring series here for the calendar.
      </p>
      <fieldset className="settings-group" disabled={pending}>
        <legend>Event details</legend>
        <div className="settings-field">
          <label htmlFor="event-title">Event title</label>
          <input
            id="event-title"
            name="title"
            maxLength={120}
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </div>
        <div className="settings-field">
          <label htmlFor="event-description">Event details</label>
          <FormattingTextarea
            id="event-description"
            name="description"
            maxLength={3000}
            rows={6}
            required
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
          />
        </div>
        <div className="settings-field">
          <label htmlFor="event-location">Meeting location</label>
          <input
            id="event-location"
            name="location"
            maxLength={200}
            required
            value={draft.location}
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
          />
        </div>
        <p id="event-time-help">
          All dates and times are Philippine time (UTC+8).
        </p>
        <div className="event-time-inputs">
          <div className="settings-field">
            <label htmlFor="event-start">Starts</label>
            <input
              id="event-start"
              name="startsAt"
              type="datetime-local"
              required
              aria-describedby="event-time-help"
              value={draft.startsAt}
              onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })}
            />
          </div>
          <div className="settings-field">
            <label htmlFor="event-end">Ends</label>
            <input
              id="event-end"
              name="endsAt"
              type="datetime-local"
              required
              aria-describedby="event-time-help"
              value={draft.endsAt}
              onChange={(e) => setDraft({ ...draft, endsAt: e.target.value })}
            />
          </div>
        </div>
      </fieldset>
      <fieldset className="settings-group" disabled={pending}>
        <legend>Repeat and skipped dates</legend>
        <div className="settings-field">
          <label htmlFor="event-repeat">Repeat</label>
          <select
            id="event-repeat"
            name="recurrence"
            value={draft.recurrence}
            onChange={(e) =>
              setDraft({
                ...draft,
                recurrence: e.target.value as ChurchEvent["recurrence"],
                ...(e.target.value === "none"
                  ? { recurrenceUntil: "", skippedDates: "" }
                  : {}),
              })
            }
          >
            <option value="none">Does not repeat</option>
            <option value="weekly">Every week</option>
          </select>
        </div>
        {draft.recurrence === "weekly" ? (
          <>
            <div className="settings-field">
              <label htmlFor="event-until">Repeat until</label>
              <input
                id="event-until"
                name="recurrenceUntil"
                type="date"
                required
                value={draft.recurrenceUntil}
                onChange={(e) =>
                  setDraft({ ...draft, recurrenceUntil: e.target.value })
                }
              />
              <p>Choose a date within one year of the first gathering.</p>
            </div>
            <div className="settings-field">
              <label htmlFor="event-skips">Skipped dates (optional)</label>
              <textarea
                id="event-skips"
                name="skippedDates"
                rows={3}
                maxLength={600}
                value={draft.skippedDates}
                onChange={(e) =>
                  setDraft({ ...draft, skippedDates: e.target.value })
                }
              />
              <p>
                Enter one date per line as YYYY-MM-DD. Use dates on this series’
                weekly meeting day. Skipped gatherings are omitted from the
                website and calendar.
              </p>
            </div>
          </>
        ) : (
          <>
            <input type="hidden" name="recurrenceUntil" value="" />
            <input type="hidden" name="skippedDates" value="" />
          </>
        )}
      </fieldset>
      <details className="announcement-preview">
        <summary>Preview current edits</summary>
        <article className="announcement-card">
          <h2>{draft.title || "Event title"}</h2>
          <p>{draft.location}</p>
          <p>
            {draft.startsAt.replace("T", " ")} –{" "}
            {draft.endsAt.replace("T", " ")} (Philippine time)
          </p>
          <FormattedText>{draft.description}</FormattedText>
        </article>
      </details>
      <p>
        Publish makes the event public. Cancellation leaves a public notice;
        archiving removes the event from the website and calendar.
      </p>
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
          {event.status === "published" ? "Publish changes" : "Publish"}
        </button>
        {event.revision > 0 && event.status !== "cancelled" && (
          <button
            className="secondary-button"
            type="submit"
            name="intent"
            value="cancelled"
            disabled={pending}
          >
            {draft.recurrence === "weekly" ? "Cancel series" : "Cancel event"}
          </button>
        )}
        {event.revision > 0 && event.status !== "archived" && (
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
        <Link href="/admin/events">Back to events</Link>
      </div>
      {pending && <p role="status">Saving…</p>}
    </form>
  );
}
