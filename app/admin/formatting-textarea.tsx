"use client";
import { useId, useRef, useState, type TextareaHTMLAttributes } from "react";
import { toggleTextFormat } from "../../lib/text-formatting";
import { FormattedText } from "../formatted-text";
type Props = TextareaHTMLAttributes<HTMLTextAreaElement>;
export function FormattingTextarea(props: Props) {
  const tabId = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [local, setLocal] = useState(String(props.defaultValue || ""));
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  const text = props.value === undefined ? local : String(props.value);
  function apply(before: string, after = "", line = false) {
    const area = ref.current;
    if (!area) return;
    const edit = toggleTextFormat(
      text,
      area.selectionStart,
      area.selectionEnd,
      before,
      after,
      line,
    );
    const next = edit.text;
    if (props.maxLength && next.length > props.maxLength) {
      setNotice("This formatting would exceed the field’s character limit.");
      return;
    }
    setNotice("");
    setLocal(next);
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )?.set;
    setter?.call(area, next);
    area.dispatchEvent(new Event("input", { bubbles: true }));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(edit.start, edit.end);
    });
  }
  return (
    <div className="formatting-editor">
      <div
        className="formatting-tabs"
        role="tablist"
        aria-label="Editor mode"
        onKeyDown={(event) => {
          const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
          if (!keys.includes(event.key)) return;
          event.preventDefault();
          const next =
            event.key === "Home"
              ? false
              : event.key === "End"
                ? true
                : !preview;
          setPreview(next);
          const tabs =
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              '[role="tab"]',
            );
          tabs[next ? 1 : 0]?.focus();
        }}
      >
        {(["Write", "Preview"] as const).map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={tabId + "-tab-" + index}
            aria-controls={tabId + "-panel-" + index}
            aria-selected={preview === (index === 1)}
            tabIndex={preview === (index === 1) ? 0 : -1}
            onClick={() => setPreview(index === 1)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={tabId + "-panel-0"}
        aria-labelledby={tabId + "-tab-0"}
        hidden={preview}
      >
        <div
          className="formatting-toolbar"
          role="group"
          aria-label="Text formatting"
        >
          {(
            [
              ["Bold", "**", "**", false],
              ["Italic", "_", "_", false],
              ["Heading", "## ", "", true],
              ["Bullets", "- ", "", true],
              ["Numbered list", "1. ", "", true],
              ["Quote", "> ", "", true],
              ["Link", "[", "](https://example.com)", false],
            ] as const
          ).map(([label, before, after, line]) => (
            <button
              key={label}
              title={label}
              className={
                "format-button format-" +
                label.toLowerCase().replaceAll(" ", "-")
              }
              type="button"
              disabled={props.disabled || preview}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => apply(before, after, line)}
            >
              {label}
            </button>
          ))}
        </div>
        <textarea
          {...props}
          ref={ref}
          value={text}
          defaultValue={undefined}
          hidden={preview}
          onInvalid={(event) => {
            props.onInvalid?.(event);
            setPreview(false);
            requestAnimationFrame(() => ref.current?.focus());
          }}
          onKeyDown={(event) => {
            props.onKeyDown?.(event);
            if (
              event.defaultPrevented ||
              event.altKey ||
              !(event.ctrlKey || event.metaKey)
            )
              return;
            const key = event.key.toLowerCase();
            if (key === "b" || key === "i") {
              event.preventDefault();
              apply(key === "b" ? "**" : "_", key === "b" ? "**" : "_");
            }
          }}
          onChange={(event) => {
            setLocal(event.target.value);
            props.onChange?.(event);
          }}
        />
      </div>
      {
        <div
          hidden={!preview}
          className="formatting-preview"
          role="tabpanel"
          id={tabId + "-panel-1"}
          aria-labelledby={tabId + "-tab-1"}
          tabIndex={0}
        >
          <FormattedText>
            {preview ? text || "Your formatted content will appear here." : ""}
          </FormattedText>
        </div>
      }
      <p className="formatting-help">
        Use the toolbar or Markdown. Ctrl/Cmd+B makes text bold; Ctrl/Cmd+I
        italicizes it. Replace the example URL when adding a link.
      </p>
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}
