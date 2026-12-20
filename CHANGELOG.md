# Changelog

## [1.8.1](https://github.com/gbgabiola/fbcsi/compare/v1.8.0...v1.8.1) (2026-12-17)

### Fixes

* **admin:** Focus the settings field that needs correcting ([ebc9d20](https://github.com/gbgabiola/fbcsi/commit/ebc9d20385a15e86a80ad27482dc00c29c8f1cd1))

## [1.8.0](https://github.com/gbgabiola/fbcsi/compare/v1.7.0...v1.8.0) (2026-12-16)

### Features

* **seo:** Share metadata across pages and list sermons in the sitemap ([f623577](https://github.com/gbgabiola/fbcsi/commit/f623577944b60c8ab86eb1b782d1b022ae17ab63))
* **site:** Improve visitor contact, content accuracy and security ([f4d4f58](https://github.com/gbgabiola/fbcsi/commit/f4d4f589c332a0e039732762fc6b85b3b3dd047f))
* **updates:** Manage featured Facebook posts in church settings ([f0c3004](https://github.com/gbgabiola/fbcsi/commit/f0c3004a053a83fd83b3e4ab49025341baac009e))
* **visit:** Surface contact details and clarify unconfirmed times ([e4cd713](https://github.com/gbgabiola/fbcsi/commit/e4cd71302d02b6526f9078ec0bf734070b99f77c))

### Fixes

* **brand:** Serve sharp favicons and a home screen icon ([578b3c5](https://github.com/gbgabiola/fbcsi/commit/578b3c588af84504e8d124029da72bee46c5ed98))
* **content:** Label general Baptist practices as background ([a394474](https://github.com/gbgabiola/fbcsi/commit/a3944749ea261aa31eb681919d984aa6b049d422))

### Performance

* **home:** Render formatted content on the server ([ed3973b](https://github.com/gbgabiola/fbcsi/commit/ed3973b1edecd32354320ff41cf1740196541c62))

### Security

* **admin:** Guard the admin layout and require Turnstile in production ([7a83872](https://github.com/gbgabiola/fbcsi/commit/7a83872f8947ce11f5ed23c6a3200f8fa4fbb0f8))
* **headers:** Add baseline security headers ([f17fc22](https://github.com/gbgabiola/fbcsi/commit/f17fc22c7c50c25b03c794ff61227da3880ed985))

## [1.7.0](https://github.com/gbgabiola/fbcsi/compare/v1.6.0...v1.7.0) (2026-12-12)

- Refine the administration workspace with a compact sidebar, breadcrumb header and responsive content panels.
- Add a modal mobile menu with Escape dismissal and focus return.
- Consolidate administrator access checks and remove obsolete files and styling.
- Exclude browser artifacts from deployment uploads and label the repository counter Repo Views.

## [1.6.0](https://github.com/gbgabiola/fbcsi/compare/v1.5.0...v1.6.0) (2026-12-09)

- Introduce a responsive CMS dashboard, sidebar navigation and dedicated church settings page.
- Add formatted content editing with Write and Preview tabs, headings, lists, quotes and safe links.
- Toggle bold and underscore italics without duplicate markers, with keyboard shortcuts and required-field recovery.
- Support explicitly enabled localhost previews while keeping deployed administrator access protected.

## [1.5.0](https://github.com/gbgabiola/fbcsi/compare/v1.4.0...v1.5.0) (2026-12-09)

- Check saved church export formats, dates and record counts locally without uploading file contents.
- Reject unsupported exports, duplicate records and oversized files with clear recovery messages.
- Preserve recurring event end dates across server time zones.

## [1.4.0](https://github.com/gbgabiola/fbcsi/compare/v1.3.0...v1.4.0) (2026-12-05)

- Publish church announcements with private drafts, previews and expiry dates.
- Manage dated gatherings, weekly events, skipped dates and cancellations.
- Browse upcoming events and download or subscribe to church calendars.
- Publish searchable sermon recordings with speaker, passage and series information.
- Show recent messages and load YouTube playback on request.
- Edit and preview church history, ministry information and an approved statement of faith.
- Download private content exports with settings, drafts, calendar details and sermon information.
- Resolve release candidates from the current branch commit.

## [1.3.0](https://github.com/gbgabiola/fbcsi/compare/v1.2.1...v1.3.0) (2026-12-04)

- Organize church settings into location, contact/social, welcome and weekly schedule sections.
- Track unpublished changes and prompt before leaving edited settings.
- Retain failed submissions and clear the unpublished marker after successful publication.
- Improve scrolling during page navigation.

## [1.2.1](https://github.com/gbgabiola/fbcsi/compare/v1.2.0...v1.2.1) (2026-12-04)

- Add retry, homepage and church Facebook links when a page cannot load.
- Provide a branded missing-page screen with clear navigation.

## [1.2.0](https://github.com/gbgabiola/fbcsi/compare/v1.1.0...v1.2.0) (2026-12-04)

- Manage weekly gatherings and show published times in the Sunday summary and weekly schedule.
- Keep regular service defaults editable and display unconfirmed times as “To be announced”.
- Restore footer call links and improve contact and welcome editing.

## [1.1.0](https://github.com/gbgabiola/fbcsi/compare/v1.0.0...v1.1.0) (2026-12-04)

- Manage church contact details, social links, and welcome content through the sole administrator.
- Publish validated settings to the homepage and footer with protection against conflicting saves.
- Use Neon email-code authentication with server-side Turnstile verification.
- Follow the system theme with the sun-and-moon switch.

## [1.0.0](https://github.com/gbgabiola/fbcsi/releases/tag/v1.0.0) (2026-11-23)

- Launch the church website with service times, directions, beliefs, and a Bible guide.
- Add the official logo, favicon, and Facebook post embeds.
- Provide single-administrator email-code sign-in through Supabase.
- Configure Vercel deployment and validated GitHub releases.
