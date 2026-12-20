# Contributing

This is the website of Fundamental Baptist Church in San Isidro. Reports of
wrong service details, broken links, accessibility problems, or other bugs are
welcome as [issues](https://github.com/gbgabiola/fbcsi/issues).

Church content such as announcements, events, sermons, and contact details is
managed in the site's administration pages, not in pull requests. Publish only
information the church has confirmed; see [Managing content](docs/content.md).

To propose a code change:

1. Follow [Development](docs/development.md) to set up the project.
2. Branch from `main` and keep the change focused.
3. Run `npm run check`, and `npm run test:browser` for UI changes.
4. Open a pull request with a
   [Conventional Commits](https://www.conventionalcommits.org) title, such as
   `fix(events): Hide cancelled events after they end`. The title sets the next
   version; see [Releasing](docs/releasing.md).

Report security problems privately as described in [SECURITY.md](SECURITY.md).
