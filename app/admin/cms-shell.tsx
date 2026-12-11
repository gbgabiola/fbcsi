"use client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ThemeSwitch } from "../theme-switch";
import { signOut } from "./actions";
const links = [
  ["/admin", "Dashboard", "M4 10h16M10 10v10"],
  ["/admin/announcements", "Announcements", "M8 9h8M8 13h8M8 17h5"],
  ["/admin/events", "Events & calendar", "M4 9h16M8 3v4M16 3v4M8 13h2M14 13h2"],
  ["/admin/sermons", "Sermon library", "m10 8 6 4-6 4V8Z"],
  ["/admin/settings", "Church settings", "M8 9h8M8 15h8M10 7v4M14 13v4"],
  ["/admin/export", "Content exports", "M12 7v9m-4-4 4 4 4-4"],
] as const;
export function CmsShell({ children }: { children: ReactNode }) {
  const path = usePathname(),
    [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const active = links.find(([href]) =>
    href === "/admin"
      ? path === href
      : path === href || path.startsWith(href + "/"),
  );
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    if (!element) return;
    const original = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    const desktop = matchMedia("(min-width:1024px)");
    const resize = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", resize);
    resize();
    return () => {
      desktop.removeEventListener("change", resize);
      element.close();
      document.body.style.overflow = original;
      if (!desktop.matches) trigger.current?.focus();
    };
  }, [open]);
  function brand() {
    return (
      <Link href="/admin" className="cms-brand" onClick={() => setOpen(false)}>
        <Image src="/fbcsi-logo.jpg" width={64} height={42} alt="" />
        <span>
          Fundamental Baptist Church<small>Admin workspace</small>
        </span>
      </Link>
    );
  }
  function nav() {
    return (
      <nav className="cms-navigation" aria-label="Administration">
        <p>WORKSPACE</p>
        {links.map(([href, label, icon]) => (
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
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <path d={icon} />
            </svg>
            {label}
          </Link>
        ))}
      </nav>
    );
  }
  function identity() {
    return (
      <div className="cms-sidebar-bottom">
        <strong>Administrator</strong>
        <span>Church website management</span>
        <form action={signOut}>
          <button type="submit">Sign out</button>
        </form>
      </div>
    );
  }
  return (
    <div className="cms-shell">
      <aside className="cms-sidebar" aria-label="Workspace sidebar">
        {brand()}
        <div className="cms-nav-scroll">{nav()}</div>
        {identity()}
      </aside>
      <div className="cms-workspace">
        <header className="cms-topbar">
          <div className="cms-location">
            <button
              ref={trigger}
              type="button"
              className="cms-menu"
              aria-label="Menu"
              title="Open admin navigation"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <p>
              <span className="cms-workspace-label">
                Workspace <span aria-hidden="true">/</span>{" "}
              </span>
              {active?.[1] || "Administration"}
            </p>
          </div>
          <div className="cms-toolbar">
            <Link href="/">
              View site <span aria-hidden="true">↗</span>
            </Link>
            <ThemeSwitch />
          </div>
        </header>
        {children}
        <footer className="cms-footer">
          Fundamental Baptist Church · San Isidro
        </footer>
      </div>
      <dialog
        ref={dialog}
        className="cms-drawer"
        aria-label="Admin menu"
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX > rect.right || event.clientX < rect.left)
              setOpen(false);
          }
        }}
      >
        <div className="cms-drawer-heading">
          {brand()}
          <button
            type="button"
            className="cms-close"
            aria-label="Close admin navigation"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="cms-nav-scroll">{nav()}</div>
        {identity()}
      </dialog>
    </div>
  );
}
