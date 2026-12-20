# Deployment

| Environment | Host   | URL                      | Database                     |
| ----------- | ------ | ------------------------ | ---------------------------- |
| Production  | Vercel | https://fbcsi.vercel.app | Neon production branch       |
| Preview     | Vercel | One per pull request     | As set for Preview in Vercel |
| Local       | —      | http://localhost:3000    | Optional; use a Neon branch  |

## Vercel

Vercel deploys `main` to production and every pull request to a preview.
`vercel.json` installs with `npm ci` and builds with `npm run check`, so a
deployment fails if formatting, type checks, unit tests, or the build fail.
`package.json` pins Node.js 24.

Set the [environment variables](development.md#environment-variables) in the
Vercel project for Production and Preview. Leave `DEV_ADMIN_BYPASS` unset; it
has no effect on Vercel.

## Neon

The database and administrator sign-in both run on Neon.

1. Apply the SQL files in `migrations/` in order. Each is safe to run again.
   Try a migration on a Neon branch before production.
2. In Neon Auth, disable public sign-ups, configure SMTP for the emailed
   codes, and copy the administrator's user ID into `NEON_ADMIN_USER_ID`.
3. Set `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, and `DATABASE_URL`.

Neon keeps point-in-time history for restores. The JSON export at
`/admin/export` is an extra copy of the content, not a full backup.

## Turnstile

Create a Cloudflare Turnstile widget for the website hostname and set
`TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Production sign-in stays
unavailable until both are set; previews and local development work without
them.

## Headers

| Path                   | Headers                                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| All paths              | `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` |
| `/sign-in`, `/admin/*` | `Cache-Control: private, no-store`                                                                              |

`next.config.mjs` sets the security headers and `proxy.ts` sets the cache
header. Vercel adds HTTPS and HSTS.

## Search engines

`/sitemap.xml` lists the home, events, and sermons pages plus each published
sermon, and `/robots.txt` points to it while keeping `/admin` and `/sign-in`
out of search results. The site is verified in Google Search Console with the
`google-site-verification` meta tag in `app/layout.tsx`; keep it while the
Search Console property is in use.

## Changing the production domain

1. Add the domain in Vercel and authorize it in the Turnstile widget.
2. Set `SITE_URL` to the new HTTPS address and redeploy.
3. Add the new address as a Search Console property and submit its sitemap.
