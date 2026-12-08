export function toggleTextFormat(
  text: string,
  start: number,
  end: number,
  before: string,
  after: string,
  line = false,
) {
  let from = start,
    to = end;
  if (line) {
    from = start === 0 ? 0 : text.lastIndexOf("\n", start - 1) + 1;
    const last = end > start && text[end - 1] === "\n" ? end - 1 : end;
    const next = text.indexOf("\n", last);
    to = next < 0 ? text.length : next;
    const lines = text.slice(from, to).split("\n");
    const own =
      before === "1. "
        ? /^\d+\. /
        : before === "## "
          ? /^#{1,6} /
          : before === "- "
            ? /^[-+*] /
            : /^> /;
    const remove = lines
      .filter((value) => value.trim())
      .every((value) => own.test(value));
    const content = lines
      .map((value, index) => {
        if (!value.trim()) return value;
        if (remove) return value.replace(own, "");
        const clean = value.replace(/^(?:#{1,6} |[-+*] |\d+\. |> )/, "");
        return (before === "1. " ? String(index + 1) + ". " : before) + clean;
      })
      .join("\n");
    return {
      text: text.slice(0, from) + content + text.slice(to),
      start: from,
      end: from + content.length,
    };
  }
  const selected = text.slice(start, end) || "text";
  const marked = (value: string) => {
    if (before === "*") {
      const a = value.match(/^\*+/)?.[0].length || 0,
        b = value.match(/\*+$/)?.[0].length || 0;
      return a % 2 === 1 && b % 2 === 1;
    }
    return value.startsWith(before) && value.endsWith(after);
  };
  let insertion: string;
  if (before === "[") {
    const full = selected.match(/^\[([^\]]*)\]\(([^)]*)\)$/);
    const suffix = text.slice(end).match(/^\]\([^)]*\)/);
    if (full) insertion = full[1];
    else if (start > 0 && text[start - 1] === "[" && suffix) {
      from--;
      to += suffix[0].length;
      insertion = selected;
    } else insertion = before + selected + after;
  } else if (
    start < end &&
    marked(selected) &&
    selected.length > before.length + after.length
  ) {
    insertion = selected.slice(before.length, selected.length - after.length);
  } else {
    const left = text.slice(0, start).match(/\*+$/)?.[0].length || 0;
    const right = text.slice(end).match(/^\*+/)?.[0].length || 0;
    const active =
      before === "_"
        ? text[start - 1] === "_" && text[end] === "_"
        : before === "*"
          ? left % 2 === 1 && right % 2 === 1
          : left >= 2 && right >= 2;
    if (active && start < end) {
      from -= before.length;
      to += after.length;
      insertion = selected;
    } else insertion = before + selected + after;
  }
  return {
    text: text.slice(0, from) + insertion + text.slice(to),
    start: from,
    end: from + insertion.length,
  };
}
