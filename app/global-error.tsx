"use client";

import { ErrorRecovery } from "./error-recovery";

export default function GlobalError() {
  return (
    <html lang="en" style={{ colorScheme: "light dark" }}>
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          background: "Canvas",
          color: "CanvasText",
        }}
      >
        <ErrorRecovery />
      </body>
    </html>
  );
}
