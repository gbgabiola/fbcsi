# Fundamental Baptist Church · San Isidro

[![CI](https://github.com/gbgabiola/fbcsi/actions/workflows/ci.yml/badge.svg)](https://github.com/gbgabiola/fbcsi/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/gbgabiola/fbcsi?color=552146)](https://github.com/gbgabiola/fbcsi/releases/latest)
[![Repo Views](https://hits.sh/github.com/gbgabiola/fbcsi.svg?label=Repo%20Views&color=552146&labelColor=32142e)](https://hits.sh/github.com/gbgabiola/fbcsi/)

Website of Fundamental Baptist Church in San Isidro, with service times,
directions, announcements, events, recorded sermons, and a content manager for
one administrator.

[Visit the website](https://fbcsi.vercel.app)

Built with Next.js, React, and TypeScript, with content in Neon Postgres and
email-code sign-in through Neon Auth and Cloudflare Turnstile. Vercel hosts
production and pull request previews. Public pages work without any
configuration, using the built-in church details.

## Quick start

Use the Node.js version in `.nvmrc`.

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. See [Development](docs/development.md) for the
environment variables and local administrator access.

## Commands

| Command                | Purpose                                                 |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start the development server at `http://localhost:3000` |
| `npm run build`        | Build the production site into `.next/`                 |
| `npm start`            | Serve the production build                              |
| `npm run check`        | Type-check, run the unit tests, then build              |
| `npm run test:browser` | Run the Playwright browser tests                        |

## Documentation

- [Architecture](docs/architecture.md): structure, routes, data, caching, and security
- [Development](docs/development.md): setup, environment variables, scripts, tests, and configuration files
- [Managing content](docs/content.md): church settings, announcements, events, sermons, and exports
- [Deployment](docs/deployment.md): Vercel, Neon, Turnstile, migrations, and search engines
- [Releasing](docs/releasing.md): pull requests, CI, Semantic Versioning, and release-please
- [Changelog](CHANGELOG.md), [Contributing](CONTRIBUTING.md), and [Security](SECURITY.md)

## Workflow

Branch from `main`, open a pull request with a
[Conventional Commits](https://www.conventionalcommits.org) title, and use
**Squash and merge** once the checks pass. release-please turns `fix`, `feat`,
and breaking changes into a release pull request; merging it tags `vX.Y.Z` and
publishes the release. See [Releasing](docs/releasing.md).

## License

[MIT](LICENSE) · Copyright (c) 2026 Fundamental Baptist Church in San Isidro.
