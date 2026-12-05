"use client";
import { useState } from "react";
import { contentExportByteLimit } from "../../../lib/content-export";
import {
  inspectContentExport,
  type ExportFileSummary,
} from "../../../lib/content-export";
export function ExportFileCheck() {
  const [summary, setSummary] = useState<ExportFileSummary | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  return (
    <section aria-labelledby="export-file-title">
      <h2 id="export-file-title">Check a saved export</h2>
      <p>
        Check the file format, export date and record counts. The file stays on
        your device; its contents are read in your browser.
      </p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending) return;
          setSummary(null);
          setMessage("");
          if (!file) {
            setMessage("Choose a church content export file first.");
            return;
          }
          if (file.size > contentExportByteLimit) {
            setMessage("Choose a content export file of 16 MB or less.");
            return;
          }
          setPending(true);
          try {
            setSummary(inspectContentExport(await file.text()));
            setMessage(
              "The export format and record summary passed the check.",
            );
          } catch (error) {
            setMessage(
              error instanceof Error
                ? error.message
                : "The file could not be read. Try choosing it again.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        <div className="settings-field">
          <label htmlFor="content-export-file">
            Church content export file
          </label>
          <input
            id="content-export-file"
            name="exportFile"
            type="file"
            accept=".json,application/json"
            disabled={pending}
            aria-describedby="export-file-help"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setSummary(null);
              setMessage("");
            }}
          />
          <p id="export-file-help">
            Choose a JSON export of up to 16 MB. This check does not restore
            content or change the website.
          </p>
        </div>
        <button className="secondary-button" type="submit" disabled={pending}>
          {pending ? "Checking file…" : "Check file"}
        </button>
        <p role="status" aria-live="polite">
          {message}
        </p>
      </form>
      {summary && (
        <div className="export-file-summary">
          <p>
            Exported{" "}
            <time dateTime={summary.exportedAt}>
              {new Intl.DateTimeFormat("en-PH", {
                dateStyle: "long",
                timeStyle: "short",
                timeZone: "Asia/Manila",
              }).format(new Date(summary.exportedAt))}
            </time>{" "}
            (Philippine time)
          </p>
          <p>Church settings revision: {summary.settingsRevision}</p>
          <ul>
            {(["announcements", "events", "sermons"] as const).map((key) => (
              <li key={key}>
                <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong>{" "}
                {summary.counts[key].total} total · {summary.counts[key].drafts}{" "}
                {summary.counts[key].drafts === 1 ? "draft" : "drafts"} ·{" "}
                {summary.counts[key].archived} archived
              </li>
            ))}
          </ul>
          <p>
            This is a format and record-summary check. Keep full database
            backups for recovery.
          </p>
        </div>
      )}
    </section>
  );
}
