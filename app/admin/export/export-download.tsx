"use client";
import { useState } from "react";
export function ExportDownload() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setMessage("");
        try {
          const response = await fetch("/admin/export/download", {
            method: "POST",
            cache: "no-store",
          });
          if (!response.ok) {
            const result = await response.json();
            throw new Error(
              result.message ||
                "Content could not be exported. Try again later.",
            );
          }
          const url = URL.createObjectURL(await response.blob());
          const link = document.createElement("a");
          link.href = url;
          link.download = "fbcsi-content.json";
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
          setMessage(
            "The export download has started. Keep the file in a private, secure location.",
          );
        } catch (error) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Content could not be exported. Try again later.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Preparing export…" : "Download content export"}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
