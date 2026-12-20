import { publicSettings } from "../lib/settings";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { church } from "../lib/church";
import { logoImage } from "../lib/page-metadata";
import { telephoneHref } from "../lib/contact";
import { FooterIcon } from "./footer-icon";
import { themeScript } from "./theme";
import { ThemeSwitch } from "./theme-switch";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(church.url),
  title: {
    default: church.title,
    template: "%s | Fundamental Baptist Church",
  },
  description: church.description,
  openGraph: {
    type: "website",
    locale: "en_PH",
    siteName: church.name,
    images: [logoImage],
  },
  twitter: { card: "summary" },
  // Google Search Console ownership for the URL-prefix property; keep it while the property is in use.
  verification: { google: "A1Y6KsjstUDK-LCkO7AEIHVkJ6JUwfo1zVITylyYAf4" },
};

function Brand() {
  return (
    <Link className="brand" href="/">
      <Image src={church.logo} alt="" width={96} height={55} />
      <span>
        Fundamental Baptist Church<small>San Isidro</small>
      </span>
    </Link>
  );
}

const footerLinks = [
  {
    heading: "Visit",
    links: [
      { label: "Plan a visit", href: "/#visit" },
      { label: "Weekly schedule", href: "/#weekly-schedule" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "Beliefs", href: "/#beliefs" },
      { label: "Church practices", href: "/#practices" },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Facebook updates", href: "/#updates" },
      { label: "Church events", href: "/events" },
      { label: "Sermon library", href: "/sermons" },
      { label: "Bible guide", href: "/#bible" },
    ],
  },
];

async function SiteFooter() {
  const settings = await publicSettings();
  const phoneHref = telephoneHref(settings.phone);
  const { email, youtube, instagram } = settings;
  const socials = [
    { icon: "youtube", label: "YouTube", href: youtube },
    { icon: "facebook", label: "Facebook", href: settings.facebook },
    { icon: "instagram", label: "Instagram", href: instagram },
  ] as const;

  return (
    <footer className="footer-shell">
      <div className="footer wrap">
        <div className="footer-identity">
          <Brand />
          <address className="footer-contact">
            <a href={settings.map}>
              <FooterIcon name="address" />
              <span>
                {settings.village}
                <br />
                {settings.locality}, Philippines
              </span>
            </a>
            {phoneHref && (
              <a href={phoneHref}>
                <FooterIcon name="phone" />
                <span>{settings.phone}</span>
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`}>
                <FooterIcon name="email" />
                <span>{email}</span>
              </a>
            )}
          </address>
          <nav className="footer-social" aria-label="Church social media">
            {socials.map(
              ({ icon, label, href }) =>
                href && (
                  <a key={icon} href={href} aria-label={label} title={label}>
                    <FooterIcon name={icon} />
                  </a>
                ),
            )}
          </nav>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          {footerLinks.map(({ heading, links }) => (
            <div key={heading}>
              <h2>{heading}</h2>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <p className="wrap">
          <small>
            © {new Date().getUTCFullYear()} {church.name} – San Isidro. All
            rights reserved.
          </small>
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="header wrap">
            <Brand />
            <nav className="main-nav" aria-label="Main navigation">
              <a className="nav-visit" href="/#visit">
                Plan a visit
              </a>
              <Link href="/events">Events</Link>
              <Link href="/sermons">Sermons</Link>
              <a href="/#beliefs">Beliefs</a>
            </nav>
            <ThemeSwitch />
          </div>
        </header>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
