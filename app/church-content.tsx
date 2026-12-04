import type { ChurchContentValues } from "../lib/church-content";
export function ChurchStory({ content }: { content: ChurchContentValues }) {
  if (!content.aboutText && !content.ministriesText) return null;
  return (
    <section
      id="about"
      className="section wrap church-story"
      aria-labelledby="about-title"
    >
      <h2 id="about-title">Our church</h2>
      {content.aboutText && (
        <p className="announcement-body">{content.aboutText}</p>
      )}
      {content.ministriesText && (
        <>
          <h3>Ministries and outreach</h3>
          <p className="announcement-body">{content.ministriesText}</p>
        </>
      )}
    </section>
  );
}
export function ChurchStatement({ text }: { text: string }) {
  if (!text) return null;
  return (
    <section
      id="beliefs"
      className="section beliefs-section"
      aria-labelledby="beliefs-title"
    >
      <div className="wrap">
        <h2 id="beliefs-title">Our statement of faith</h2>
        <p className="announcement-body church-statement">{text}</p>
      </div>
    </section>
  );
}
