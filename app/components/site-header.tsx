"use client";

import Link from "next/link";
import type { MouseEvent } from "react";

function markInternalNavigation(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  document.documentElement.dataset.internalNavigation = "true";
}

export default function SiteHeader({ current }: { current: "home" | "projects" | "writing" }) {
  const links = [
    { href: "/", label: "home", key: "home" },
    { href: "/projects", label: "projects", key: "projects" },
    { href: "/writing", label: "writing", key: "writing" },
  ] as const;

  return (
    <header className="site-header" id="top">
      {current === "home" ? (
        <h1 className="site-name"><Link href="/" onClick={markInternalNavigation}>Yohance Pawania</Link></h1>
      ) : (
        <Link className="site-name" href="/" onClick={markInternalNavigation}>Yohance Pawania</Link>
      )}
      <nav className="site-nav" aria-label="Main navigation">
        {links.map((link) => (
          <Link key={link.key} href={link.href} onClick={markInternalNavigation} aria-current={current === link.key ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
