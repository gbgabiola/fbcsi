import { church } from "../lib/church";
import {
  facebookPostDateLabel,
  type FacebookPostLink,
} from "../lib/facebook-posts";
import { FacebookPost } from "./facebook-post";

export function ChurchUpdates({
  facebook = church.facebook,
  posts,
}: {
  facebook?: string;
  posts: FacebookPostLink[];
}) {
  return (
    <section
      id="updates"
      className="section wrap church-updates"
      aria-labelledby="updates-title"
    >
      <div className="section-intro">
        <h2 id="updates-title">
          {posts.length
            ? "Featured Facebook posts"
            : "Church updates on Facebook"}
        </h2>
        <p>
          {posts.length
            ? "Selected posts from the church’s Facebook Page. Visit the Page for the newest updates."
            : "Follow the church’s Facebook Page for photos, news and updates."}
        </p>
      </div>
      {posts.length > 0 && (
        <ul className="facebook-posts">
          {posts.map(({ title, date, url }) => (
            <li key={url}>
              <article>
                <time dateTime={date}>{facebookPostDateLabel(date)}</time>
                <h3>{title}</h3>
                <FacebookPost title={title} url={url} />
                <p className="facebook-post-note">
                  Preview not showing? Your browser may be blocking Facebook
                  content.{" "}
                  <a className="text-link" href={url}>
                    Open on Facebook <span aria-hidden="true">↗</span>
                  </a>
                </p>
              </article>
            </li>
          ))}
        </ul>
      )}
      <a className="button" href={facebook}>
        Visit the Facebook Page <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}
