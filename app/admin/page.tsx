import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthentication } from "../../lib/auth/server";
export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
const sections = [
  {
    href: "/admin/announcements",
    title: "Announcements",
    text: "Share church news, notices and updates.",
    action: "Manage announcements",
  },
  {
    href: "/admin/events",
    title: "Events & calendar",
    text: "Plan gatherings, recurring meetings and outreach.",
    action: "Manage events",
  },
  {
    href: "/admin/sermons",
    title: "Sermon library",
    text: "Publish recordings with Bible passages and series.",
    action: "Manage sermons",
  },
  {
    href: "/admin/settings",
    title: "Church settings",
    text: "Edit your welcome, ministries, contact details and weekly schedule.",
    action: "Edit church settings",
  },
  {
    href: "/admin/export",
    title: "Content exports",
    text: "Download a private copy of your content and check saved files.",
    action: "Manage exports",
  },
];
export default async function Dashboard() {
  const auth = await createAuthentication();
  if (!auth || (await auth.access()) !== "granted") redirect("/sign-in");
  return (
    <main id="main" className="wrap section">
      <div className="admin-panel">
        <p className="cms-eyebrow">CHURCH CONTENT MANAGEMENT</p>
        <h1>Dashboard</h1>
        <p className="cms-intro">
          Welcome back. Keep your church website current and welcoming.
        </p>
        <div className="cms-quick">
          <div>
            <h2>What would you like to share?</h2>
            <p>Create a draft, review it, then publish when it’s ready.</p>
          </div>
          <div className="actions">
            <Link className="button" href="/admin/announcements/new">
              New announcement
            </Link>
            <Link className="secondary-button" href="/admin/events/new">
              New event
            </Link>
          </div>
        </div>
        <h2>Your workspace</h2>
        <div className="cms-cards">
          {sections.map((item) => (
            <article key={item.href}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Link href={item.href}>
                {item.action} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
        <aside className="cms-note">
          <h2>Publish with confidence</h2>
          <p>
            Draft announcements, events and sermons stay private until
            published. Church settings publish immediately when saved.
          </p>
        </aside>
      </div>
    </main>
  );
}
