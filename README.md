# Fundamental Baptist Church · San Isidro

[![README views](https://hits.sh/github.com/gbgabiola/fbcsi.svg?label=README%20views&color=552146&labelColor=32142e)](https://hits.sh/github.com/gbgabiola/fbcsi/)

Church website built with Next.js, TypeScript, and Neon, deployed on [Vercel](https://fbcsi.vercel.app/). One administrator signs in using an email code.

## Development

Use Node.js 24.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Public pages work without authentication configuration.

## Configuration

Set NEON_AUTH_BASE_URL, a random NEON_AUTH_COOKIE_SECRET of at least 32 characters, and NEON_ADMIN_USER_ID in .env.local or Vercel. Disable public sign-ups in Neon Auth, create the sole administrator, and configure SMTP.

Set DATABASE_URL for server-side settings access and apply the SQL files in migrations/ in order. Set SITE_URL to the production HTTPS address. The administrator can publish church contact details, welcome content, and weekly gatherings at /admin. Revision checks prevent stale tabs from overwriting changes. Manage announcement drafts, publication, expiry and archiving at /admin/announcements. Announcement expiry uses Philippine time.

For CAPTCHA, set TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY on the application server and authorize the deployed hostname in Turnstile. Keep credentials out of Git.

## Checks and deployment

```sh
npm run typecheck
npm run build
npm test
```

Vercel deploys main to production and creates pull request previews. The build settings in vercel.json run the checks. Verify administrator sign-in and sign-out after deployment.

## Git workflow and releases

Use short-lived branches and focused Conventional Commits, such as feat(admin), fix(auth), and docs(readme). Open a pull request into main and merge after CI passes using a merge commit to preserve individual commits. Delete the merged remote and local branches.

Release Please evaluates merged Conventional Commits and maintains one pending release PR. Related features and fixes can accumulate there. Documentation, tests, refactoring, and CI changes normally wait for a user-facing release. Review the version bump and concise change bullets after each PR, and merge the release PR when the batch is ready.

The Release workflow checks main and explicitly verifies the release candidate commit. Review its Release candidate checks status before merging. Merging the release PR with a merge commit publishes the version tag and GitHub Release after main passes verification. Vercel deploys main independently, so confirm the corresponding production deployment before describing a release as live.

GitHub must allow Actions to create pull requests for this workflow. The workflow has no approval or automatic merge step.

## License

[MIT](LICENSE) · Copyright (c) 2026 gbgabiola.
