"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeSwitch } from "../theme-switch";
import { signOut } from "./actions";
const links = [
  ["/admin", "Dashboard"],
  ["/admin/announcements", "Announcements"],
  ["/admin/events", "Events & calendar"],
  ["/admin/sermons", "Sermon library"],
  ["/admin/settings", "Church settings"],
  ["/admin/export", "Content exports"],
] as const;
export function CmsShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = links.find(([href]) =>
    href === "/admin" ? path === href : path.startsWith(href),
  );
  return (
    <div className="cms-shell">
      <aside className="cms-sidebar">
        <Link
          href="/admin"
          className="cms-brand"
          onClick={() => setOpen(false)}
        >
          <Image src="/fbcsi-logo.jpg" width={72} height={42} alt="" />
          <span>
            Fundamental Baptist Church<small>WEBSITE ADMINISTRATION</small>
          </span>
        </Link>
        <button
          className="secondary-button cms-menu"
          type="button"
          aria-expanded={open}
          aria-controls="cms-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close menu" : "Menu"}
        </button>
        <nav
          id="cms-navigation"
          className={open ? "cms-navigation is-open" : "cms-navigation"}
          aria-label="Administration"
        >
          <p>WORKSPACE</p>
          {links.map(([href, label], index) => (
            <Link
              key={href}
              href={href}
              aria-current={active?.[0] === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="16" height="16" rx="3" />
                {index === 0 ? (
                  <path d="M4 10h16M10 10v10" />
                ) : (
                  <path d="M8 9h8M8 13h8M8 17h5" />
                )}
              </svg>
              {label}
            </Link>
          ))}
        </nav>
        <div className="cms-sidebar-bottom">
          <a href="/">
            View public website <span aria-hidden="true">↗</span>
          </a>
          <form action={signOut}>
            <button type="submit" className="secondary-button">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="cms-workspace">
        <header className="cms-topbar">
          <div>
            <span className="cms-eyebrow">ADMINISTRATION</span>
            <p>{active?.[1] || "Church administration"}</p>
          </div>
          <div className="cms-toolbar">
            <span className="cms-admin-label">Administrator</span>
            <ThemeSwitch />
          </div>
        </header>
        {children}
        <footer className="cms-footer">
          Fundamental Baptist Church · San Isidro
        </footer>
      </div>
    </div>
  );
}
