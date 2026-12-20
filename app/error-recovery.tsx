"use client";

import { church } from "../lib/church";

export function ErrorRecovery() {
  return (
    <>
      <title>Page unavailable | Fundamental Baptist Church</title>
      <meta name="robots" content="noindex, nofollow" />
      <main
        id="main"
        style={{
          width: "min(calc(100% - 2.5rem), 48rem)",
          margin: "4rem auto",
          lineHeight: 1.7,
        }}
      >
        <img
          src={church.logo}
          alt="Fundamental Baptist Church — San Isidro"
          width={192}
          height={110}
          style={{
            display: "block",
            maxWidth: "100%",
            height: "auto",
            background: "#fff",
          }}
        />
        <h1>We couldn’t load this page</h1>
        <p>
          Please try again. You can also visit our Facebook page for church
          updates and inquiries.
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: ".7rem 1rem",
              border: "1px solid #552146",
              borderRadius: 4,
              background: "#552146",
              color: "#fff",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <a href="/">Return to homepage</a>
          <a href={church.facebook}>Visit our Facebook page</a>
        </div>
      </main>
    </>
  );
}
