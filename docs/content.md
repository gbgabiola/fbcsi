# Managing content

Church content is edited by the administrator at `/admin` after signing in at
`/sign-in`. Changes appear on the website as soon as they are saved. Dates and
times use Philippine time.

Publish only information the church has confirmed. Leave a field blank rather
than guessing: blank optional sections stay hidden, and a gathering without a
time shows "Time to be confirmed".

## Church settings

`/admin/settings` holds the details shown across the site.

| Section                 | Fields                                                              |
| ----------------------- | ------------------------------------------------------------------- |
| Welcome                 | Heading and introduction on the home page                           |
| Church content          | Church story, ministry information, and approved statement of faith |
| Address                 | Village, street, city, province, and map URL                        |
| Contact                 | Phone number, email, and Facebook, YouTube, and Instagram URLs      |
| Weekly gatherings       | Day, name, and time of each regular service                         |
| Featured Facebook posts | Up to six posts with a title, date, and Facebook URL                |

Until an approved statement of faith is entered, the site shows general
Fundamental Baptist beliefs, labeled as general background rather than this
church's statement. If a save fails, the message names the field to correct
and moves the cursor to it.

## Announcements

`/admin/announcements` lists announcements. Each has a title, formatted text,
and an optional expiry time, after which it disappears from the website.

## Events

`/admin/events` lists events. An event has a title, date, start and end
times, location, and description, and can repeat weekly until a chosen date
with individual dates skipped. Cancelling a published event keeps it visible
as cancelled. Visitors can subscribe to published events through
`/events/calendar.ics`, which covers the next 90 days.

## Sermons

`/admin/sermons` lists recorded messages. Each has a title, speaker, date,
Bible passage, optional series, description, and YouTube link. A published
sermon appears on `/sermons` and in the sitemap once its date has passed.

## Publishing states

| State     | Visible on the website                 |
| --------- | -------------------------------------- |
| Draft     | No                                     |
| Published | Yes                                    |
| Cancelled | Yes, marked as cancelled (events only) |
| Archived  | No; can be restored later              |

## Formatting

Text areas accept simple formatting: `**bold**`, `*italics*`, headings, lists,
quotes, and links. The toolbar above each text area inserts them.

## Exports

`/admin/export` downloads all content as a private JSON file and can check a
previously downloaded file. Keep exports private; they are a convenience copy,
not a replacement for database backups.
