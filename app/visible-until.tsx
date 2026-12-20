"use client";

import { useEffect, useState, type ReactNode } from "react";

const maximumTimeout = 2147483647;

/** Hides server-rendered content once it expires while the page stays open. */
export function VisibleUntil({
  until,
  children,
}: {
  until: string | null;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!until) return;
    const remaining = Date.parse(until) - Date.now();
    if (remaining <= 0) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(
      () => setVisible(false),
      Math.min(remaining + 50, maximumTimeout),
    );
    return () => clearTimeout(timer);
  }, [until]);
  return visible ? children : null;
}
