# Fundamental Baptist Church · San Isidro

[![Repo Views](https://hits.sh/github.com/gbgabiola/fbcsi.svg?label=Repo%20Views&color=552146&labelColor=32142e)](https://hits.sh/github.com/gbgabiola/fbcsi/)

Church website built with Next.js, TypeScript and Neon. Hosted on [Vercel](https://fbcsi.vercel.app/) with email-code access for one administrator.

## Development

Requires Node.js 24.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Public pages work without authentication configuration.

## Configuration

Set the values in `.env.example` in `.env.local` or your hosting environment:

- `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (at least 32 random characters) and `NEON_ADMIN_USER_ID` for administrator access. Disable public sign-ups and configure SMTP in Neon Auth.
- `DATABASE_URL` for server-side database access. Apply SQL files in `migrations/` in order.
- `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` for sign-in protection; both are required in production. Authorize the website hostname in Turnstile.
- `SITE_URL` for the production HTTPS address.

Manage contact details, welcome content, church information and weekly gatherings at `/admin/settings`; manage announcements at `/admin/announcements`, calendar events at `/admin/events` and recorded messages at `/admin/sermons`. Schedule and expiry times use Philippine time. Download or check private JSON content exports at `/admin/export`.

## Commands

```sh
npm run typecheck
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

Vercel deploys `main` and provides pull request previews.

## Releases

Versions follow [Semantic Versioning](https://semver.org) and are tagged
`vX.Y.Z`. Changes reach `main` only through pull requests that pass the `verify`
and `title` checks. Pull requests are squash-merged, so each title becomes one
commit on `main` and must follow
[Conventional Commits](https://www.conventionalcommits.org), for example
`fix(events): Hide cancelled events after they end`.

After each merge, [Release Please](https://github.com/googleapis/release-please)
updates a release pull request with the next version: `fix` and `perf` bump the
patch version, `feat` the minor version, and a `!` after the type or a
`BREAKING CHANGE:` footer the major version. Merge that pull request to tag the
release and publish its notes on GitHub. The release workflow opens it as the
`gbgabiola-release` GitHub App, so its checks run like any other; the App's
client ID and private key are stored as the `RELEASE_APP_CLIENT_ID` and
`RELEASE_APP_PRIVATE_KEY` repository secrets.

## License

[MIT](LICENSE) · Copyright (c) 2026 gbgabiola.
