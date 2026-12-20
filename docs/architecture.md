# Architecture

The site is a Next.js App Router application. Public pages are server-rendered
and cached; the administration pages are dynamic and private. Content lives in
a Neon Postgres database, and the built-in church details in `lib/church.ts`
are used when no database is configured.

## Directory layout

| Path             | Contents                                                                |
| ---------------- | ----------------------------------------------------------------------- |
| `app/`           | Routes, the root layout, public page sections, icons, and global styles |
| `app/admin/`     | Content manager pages, forms, and server actions                        |
| `app/sign-in/`   | Administrator sign-in with an emailed code                              |
| `lib/`           | Data access, validation, formatting, and metadata helpers               |
| `lib/auth/`      | Neon Auth setup, administrator checks, Turnstile, and local access      |
| `migrations/`    | SQL migrations, applied in order                                        |
| `public/`        | Files served as-is, such as the church logo                             |
| `tests/`         | Node unit tests (`*.test.mjs`) for the `lib/` modules                   |
| `tests/browser/` | Playwright tests for the public pages and the content manager           |
| `proxy.ts`       | Marks sign-in and administration responses as private and uncacheable   |

## Routes

| Route                                          | Source                            |
| ---------------------------------------------- | --------------------------------- |
| `/`                                            | `app/page.tsx`                    |
| `/events`, `/events/calendar.ics`              | `app/events/`                     |
| `/sermons`, `/sermons/<id>`                    | `app/sermons/`                    |
| `/sign-in`                                     | `app/sign-in/`                    |
| `/admin` and its sections                      | `app/admin/`                      |
| `/sitemap.xml`, `/robots.txt`                  | `app/sitemap.ts`, `app/robots.ts` |
| `/icon.png`, `/apple-icon.png`, `/favicon.ico` | `app/` image files                |
| Any other path                                 | `app/not-found.tsx`               |

The home page shows the welcome message, weekly gatherings, directions,
contact links, announcements, upcoming events, recent sermons, featured
Facebook posts, beliefs, and a Bible reading guide.

## Data

| Table             | Migration                 | Holds                                         |
| ----------------- | ------------------------- | --------------------------------------------- |
| `church_settings` | `001_church_settings.sql` | One row of settings in a `values` JSON object |
| `announcements`   | `002_announcements.sql`   | Announcements with an optional expiry         |
| `church_events`   | `003_events.sql`          | One-time and weekly events                    |
| `sermons`         | `004_sermons.sql`         | Recorded messages with YouTube videos         |

Every table has a `revision` column. Each save sends the revision the form
was loaded with and fails if the row changed in the meantime, so one browser
tab can't overwrite another's edits. Announcements, events, and sermons move
between draft, published, and archived; events can also be cancelled. Public
queries return only published items, plus cancelled events so visitors see
the cancellation.

## Caching

Public data is read through `unstable_cache`, and the content manager's server
actions revalidate the affected pages after each save, so changes appear right
away. The sitemap is regenerated at most once an hour. If the database is
unavailable, public pages keep serving the last cached version or the built-in
details.

## Formatting

Text fields accept a small Markdown subset: paragraphs, bold, italics,
headings, lists, quotes, links, line breaks, and horizontal rules. HTML is
skipped and link addresses are filtered. Formatted text is rendered on the
server; only small interactive parts, such as the theme switch and expiry
timers, run in the browser.

## Security

- Only the user whose Neon Auth ID matches `NEON_ADMIN_USER_ID` can open the
  content manager. The administration layout and every page and action check
  this on the server.
- Sign-in uses an emailed code, protected by Cloudflare Turnstile. In
  production, sign-in stays unavailable until both Turnstile keys are set.
- `next.config.mjs` sends security headers on every response, including a
  `frame-ancestors 'none'` content security policy.
- The JSON content export is an administrator-only download that checks the
  request origin.
