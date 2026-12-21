# Releasing

The repository follows [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
and [Semantic Versioning](https://semver.org). Versions are set by
[release-please](https://github.com/googleapis/release-please) from pull
request titles; nothing is versioned by hand.

## Pull requests

1. Branch from `main` with a short, descriptive name such as
   `fix/event-recurrence` or `docs/setup-guide`.
2. Open a pull request to `main` with a
   [Conventional Commits](https://www.conventionalcommits.org) title, such as
   `fix(events): Hide cancelled events after they end`. The **Pull request**
   workflow rejects other titles.
3. Review the Vercel preview and wait for the required `validate` and `title`
   checks.
4. Merge with **Squash and merge**. The pull request title and description
   become the single commit on `main`, and GitHub deletes the branch.

The `Protect main` ruleset enforces this on the default branch, with no bypass:
changes reach `main` only through a pull request, squash merging is the only
allowed method, history stays linear, the `validate` and `title` checks must
pass, and force pushes and deletion are blocked. Branches don't need to be up
to date with `main` before merging.

## Continuous integration

The **CI** workflow (`ci.yml`) runs on every pull request and push to `main`.
It installs dependencies with the Node.js version in `.nvmrc`, runs
`npm run check`, then the Playwright browser tests, and keeps traces of failed
browser tests for seven days. Its `validate` job is the required check.

## Versions

The squash commit title decides the next version:

| Title                                                                         | Release           | Example       |
| ----------------------------------------------------------------------------- | ----------------- | ------------- |
| `fix:` or `perf:`                                                             | Patch             | 1.8.1 → 1.8.2 |
| `feat:`                                                                       | Minor             | 1.8.1 → 1.9.0 |
| `!` after the type, or a `BREAKING CHANGE:` footer                            | Major             | 1.8.1 → 2.0.0 |
| `docs:`, `chore:`, `ci:`, `build:`, `refactor:`, `test:`, `style:`, `revert:` | None on their own | —             |

## Release flow

1. After each merge to `main`, the **Release** workflow runs release-please.
   When there are releasable changes, it opens or updates a pull request titled
   `chore(main): release X.Y.Z`, which bumps `package.json` and
   `.release-please-manifest.json` and adds the entries to `CHANGELOG.md`.
2. release-please acts as the **gbgabiola-release** GitHub App, so the release
   pull request is opened by `gbgabiola-release[bot]` and runs the required
   checks like any other pull request. Pull requests opened with the default
   workflow token wouldn't trigger them.
3. Check the proposed version, then merge the release pull request with
   **Squash and merge** soon after the last `feat`, `fix`, or `perf` change.
   Every merge to `main` is already live, so the release only versions what
   production serves; published tags can't be changed.
4. release-please tags the merge commit `vX.Y.Z` and publishes a GitHub
   release with the same notes. Vercel deploys the release commit like any
   other merge.

The App's credentials are the `RELEASE_APP_CLIENT_ID` and
`RELEASE_APP_PRIVATE_KEY` repository secrets. A private key belongs to the App,
not to one repository: any of its keys can create tokens for every repository
the App is installed on. Keep it only in these secrets, and if it leaks, delete
it in the App settings and replace the secret with a new key.

Don't edit versions, `CHANGELOG.md`, the manifest, or tags by hand. For a
deliberate version jump, set `release-as` in `release-please-config.json` for
one release and remove it afterwards.

## Release files

| File                            | Role                                                                       |
| ------------------------------- | -------------------------------------------------------------------------- |
| `.github/workflows/release.yml` | Runs release-please with the release App token                             |
| `release-please-config.json`    | Release type `node`, tags without a component, and the history start point |
| `.release-please-manifest.json` | The last released version; release-please reads and updates it             |
| `CHANGELOG.md`                  | Release notes; entries up to 1.8.1 come from the GitHub releases           |

## Dependencies

Dependabot opens one grouped pull request a month for npm and one for GitHub
Actions, with minor and patch updates only. Major updates are done by hand in
their own pull requests. Third-party actions are pinned to a full commit SHA.

Dependabot security updates are also on. When a security advisory affects a
dependency, Dependabot opens a pull request for it right away instead of waiting
for the monthly update. Merge it once its checks pass.
