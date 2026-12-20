import { FormattedText } from "./formatted-text";
import { BaptistBeliefs } from "./baptist-beliefs";
import { ChurchStory, ChurchStatement } from "./church-content";
import { publicSettings } from "../lib/settings";
import { publicAnnouncements } from "../lib/announcements";
import { publicEvents } from "../lib/events";
import { latestSermons } from "../lib/sermons";
import { RecentSermons } from "./sermon-cards";
import { eventOccurrences } from "../lib/event-fields";
import { UpcomingEvents } from "./event-cards";
import { AnnouncementFeed } from "./announcement-feed";
import { church } from "../lib/church";
import { pageMetadata } from "../lib/page-metadata";
import { telephoneHref } from "../lib/contact";
import { scheduleForDisplay } from "../lib/schedule";
import { BibleGuide } from "./bible-guide";
import { ChurchUpdates } from "./church-updates";

export const metadata = pageMetadata({
  description: church.description,
  path: "/",
});

function churchSchemaFor(church: {
  name: string;
  url: string;
  logo: string;
  facebook: string;
  youtube: string;
  instagram: string;
  map: string;
  street: string;
  locality: string;
  region: string;
  phone: string;
  email: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Church",
    name: church.name,
    url: new URL("/", church.url).href,
    image: new URL(church.logo, church.url).href,
    sameAs: [church.facebook, church.youtube, church.instagram].filter(Boolean),
    hasMap: church.map,
    ...(telephoneHref(church.phone) ? { telephone: church.phone } : {}),
    ...(church.email ? { email: church.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: church.street,
      addressLocality: church.locality,
      addressRegion: church.region,
      addressCountry: "PH",
    },
  };
}

export default async function Home() {
  const [settings, announcements, events, sermons] = await Promise.all([
    publicSettings(),
    publicAnnouncements(),
    publicEvents(),
    latestSermons(),
  ]);
  const now = Date.now();
  const weeklySchedule = scheduleForDisplay(settings.weeklySchedule);
  const sundaySchedule = weeklySchedule.filter(({ day }) => day === "Sunday");
  const hasUnconfirmedTime = weeklySchedule.some(({ start }) => !start);
  const phoneHref = telephoneHref(settings.phone);
  const publishedChurch = { ...church, ...settings };
  const churchSchema = churchSchemaFor(publishedChurch);
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(churchSchema).replace(/</g, "\\u003c"),
        }}
      />
      <section className="hero" aria-labelledby="welcome-title">
        <div className="wrap hero-inner">
          <p className="hero-location">
            {settings.village}, {settings.locality}, {settings.region}
          </p>
          <h1 id="welcome-title">{settings.welcomeTitle}</h1>
          <FormattedText className="hero-description">
            {settings.welcomeText}
          </FormattedText>
          <ul
            className="sunday-schedule"
            aria-label="Sunday service times in Philippine time"
          >
            {sundaySchedule.map(({ gathering, start }, index) => (
              <li key={index}>
                {start ? (
                  <time dateTime={start.time}>{start.label}</time>
                ) : (
                  <span>Time to be confirmed</span>
                )}
                <span>{gathering}</span>
              </li>
            ))}
          </ul>
          <div className="actions">
            <a className="button" href="#visit">
              Plan a visit
            </a>
            <a className="text-link" href={settings.map}>
              Get directions <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
      <ChurchStory content={settings} />
      <section
        id="visit"
        className="section wrap visit-grid"
        aria-labelledby="visit-title"
      >
        <div className="visit">
          <div>
            <h2 id="visit-title">Plan your visit</h2>
            <address>
              {settings.village}
              <br />
              {settings.street}
              <br />
              {settings.locality}, {settings.region}, Philippines
            </address>
          </div>
          {(phoneHref || settings.email) && (
            <ul className="visit-contact" aria-label="Contact the church">
              {phoneHref && (
                <li>
                  Call or text <a href={phoneHref}>{settings.phone}</a>
                </li>
              )}
              {settings.email && (
                <li>
                  Email{" "}
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </li>
              )}
            </ul>
          )}
          <div className="visit-links">
            <a className="button" href={settings.map}>
              Get directions <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href={settings.facebook}>
              Message us on Facebook <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="schedule">
          <h3 id="weekly-schedule">Weekly schedule</h3>
          <table aria-labelledby="weekly-schedule">
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Gathering</th>
                <th scope="col">Start time</th>
              </tr>
            </thead>
            <tbody>
              {weeklySchedule.map(({ day, gathering, start }, index) => (
                <tr key={index}>
                  <td>{day}</td>
                  <th scope="row">{gathering}</th>
                  <td>
                    {start ? (
                      <time dateTime={start.time}>{start.label}</time>
                    ) : (
                      <span className="unconfirmed">Time to be confirmed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sources">
            All times are Philippine time.
            {hasUnconfirmedTime
              ? " Please contact the church before attending a gathering whose time is still to be confirmed."
              : ""}{" "}
            Contact the church for outreach meeting points and schedule updates.
          </p>
        </div>
      </section>
      <UpcomingEvents
        items={eventOccurrences(events, now).slice(0, 6)}
        now={now}
      />
      <AnnouncementFeed items={announcements} now={now} />
      <RecentSermons items={sermons.items.slice(0, 3)} />
      <ChurchUpdates
        facebook={settings.facebook}
        posts={settings.facebookPosts}
      />
      {settings.statementOfFaith ? (
        <ChurchStatement text={settings.statementOfFaith} />
      ) : (
        <BaptistBeliefs />
      )}
      <section id="practices" className="practices section">
        <div className="wrap practice-grid">
          <div className="section-intro">
            <h2>Life in a Baptist church</h2>
            <p>
              These are common practices in Baptist churches: two ordinances and
              the role of the local congregation. For how the San Isidro
              congregation observes them, contact the church directly.
            </p>
          </div>
          <div>
            <details open>
              <summary>Believer’s baptism</summary>
              <p>
                After professing faith in Christ, believers are baptized by
                immersion, publicly identifying with his death, burial, and
                resurrection. <span className="reference">Romans 6:3–4</span>
              </p>
            </details>
            <details>
              <summary>The Lord’s Supper</summary>
              <p>
                The congregation shares bread and the cup in remembrance of
                Jesus’ death.{" "}
                <span className="reference">1 Corinthians 11:23–26</span>
              </p>
            </details>
            <details>
              <summary>The local congregation</summary>
              <p>
                Baptist congregations typically govern their own affairs under
                Christ. They gather for worship, prayer, Scripture teaching, and
                fellowship, and share the gospel through evangelism and
                missions.{" "}
                <span className="reference">Acts 2:42 · Matthew 28:18–20</span>
              </p>
            </details>
            <p className="sources">
              Further reading{" "}
              <a href="https://bbsi.edu.ph/statement-of-faith">
                Baptist Bible Seminary &amp; Institute
              </a>{" "}
              and{" "}
              <a href="https://www.bbfi.org/articles-of-faith/">
                Baptist Bible Fellowship International
              </a>
              .
            </p>
          </div>
        </div>
      </section>
      <BibleGuide />
    </main>
  );
}
