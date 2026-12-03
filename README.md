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

Set DATABASE_URL for server-side settings access and apply the SQL files in migrations/ in order. Set SITE_URL to the production HTTPS address. The administrator can publish church contact details and welcome content at /admin. Revision checks prevent stale tabs from overwriting changes.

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

Use Semantic Versioning in package.json. Prepare version changes with npm version patch --no-git-tag-version on a release branch, then commit both package files and merge through a pull request. Use minor for features and major for incompatible changes.

Create an annotated vX.Y.Z tag matching the merged package version and push it to trigger the validated GitHub Release workflow. Confirm the corresponding Vercel production deployment separately.

## License

[MIT](LICENSE) · Copyright (c) 2026 gbgabiola.
