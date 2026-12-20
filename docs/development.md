# Development

## Setup

Use the Node.js version in `.nvmrc`; `package.json` accepts any Node.js 24
release.

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

The development server runs at `http://localhost:3000`. Public pages work with
an empty `.env.local`, using the built-in church details.

## Environment variables

Set these in `.env.local`, or in Vercel for previews and production.

| Variable                  | Purpose                                                                |
| ------------------------- | ---------------------------------------------------------------------- |
| `DATABASE_URL`            | Neon Postgres connection string, used only on the server               |
| `NEON_AUTH_BASE_URL`      | Neon Auth address for administrator sign-in                            |
| `NEON_AUTH_COOKIE_SECRET` | At least 32 random characters for signing session cookies              |
| `NEON_ADMIN_USER_ID`      | Neon Auth user ID of the one administrator                             |
| `TURNSTILE_SITE_KEY`      | Cloudflare Turnstile site key for the sign-in form                     |
| `TURNSTILE_SECRET_KEY`    | Cloudflare Turnstile secret key; both keys are required in production  |
| `SITE_URL`                | Production HTTPS address, used for canonical links and the sitemap     |
| `DEV_ADMIN_BYPASS`        | `true` opens the content manager without signing in, on localhost only |

`DEV_ADMIN_BYPASS` works only with `npm run dev` on `localhost`, `127.0.0.1`,
or `[::1]`, and never on Vercel. Without `DATABASE_URL`, the content manager
shows a local preview and saves nothing.

Never point a local `.env.local` at the production database while testing.
Use a separate Neon branch instead.

## Scripts

| Script                 | Purpose                                               |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start the Next.js development server                  |
| `npm run build`        | Build the production site into `.next/`               |
| `npm start`            | Serve the production build                            |
| `npm run check`        | Run formatting, type, and unit checks, then build     |
| `npm run format`       | Format files with Prettier                            |
| `npm run format:check` | Check formatting without changing files               |
| `npm run typecheck`    | Generate route types, then type-check with TypeScript |
| `npm test`             | Run the Node unit tests in `tests/*.test.mjs`         |
| `npm run test:browser` | Run the Playwright tests in `tests/browser/`          |

## Testing

CI runs `npm run check` and the browser tests on every pull request and push
to `main`; see [Releasing](releasing.md#continuous-integration).

- **Unit tests** (`tests/*.test.mjs`) use Node's built-in test runner and
  import the `lib/` modules directly. They cover validation, scheduling,
  recurrence, exports, authorization, Turnstile, and formatting. Modules they
  test may only use type imports from other files.
- **Browser tests** (`tests/browser/*.spec.ts`) run in Chromium at desktop
  size and at a 390-pixel dark-mode viewport. Install the browser once:

  ```sh
  npx playwright install chromium
  npm run test:browser
  ```

  Playwright starts its own development server on port 3014, with the database,
  Neon Auth, and Turnstile turned off and local administrator access turned on,
  so the tests never touch real data. Its build goes to `.next-browser/`, and
  traces of failed tests are kept in `test-results/`.

## Formatting

Prettier formats the whole repository with its default settings. Run
`npm run format` before committing; `npm run check`, CI, and Vercel builds fail
on unformatted files. `.prettierignore` skips the files that npm and
release-please write. ESLint isn't set up yet: `eslint-config-next` doesn't
support TypeScript 7.

## Configuration files

| File                            | Purpose                                                       |
| ------------------------------- | ------------------------------------------------------------- |
| `.nvmrc`                        | Node.js version for local work and CI                         |
| `.env.example`                  | Environment variables to copy into `.env.local`               |
| `.prettierrc.json`              | Prettier settings (the defaults)                              |
| `.prettierignore`               | Files Prettier leaves alone                                   |
| `next.config.mjs`               | Security headers and the separate browser-test build folder   |
| `proxy.ts`                      | Private, uncacheable responses for sign-in and administration |
| `tsconfig.json`                 | Strict TypeScript settings, maintained with Next.js           |
| `playwright.config.ts`          | Viewports, the test server, its environment, and traces       |
| `vercel.json`                   | Vercel install and build commands                             |
| `.vercelignore`                 | Local files left out of Vercel CLI deployments                |
| `release-please-config.json`    | How release-please versions and tags releases                 |
| `.release-please-manifest.json` | The current released version, updated by release-please       |
| `.github/dependabot.yml`        | Monthly npm and GitHub Actions update pull requests           |
| `.github/workflows/`            | CI, pull request title, and release workflows                 |
