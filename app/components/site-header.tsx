import Link from "next/link";

export default function SiteHeader({ current }: { current: "home" | "projects" | "writing" }) {
  const links = [
    { href: "/", label: "home", key: "home" },
    { href: "/projects", label: "projects", key: "projects" },
    { href: "/writing", label: "writing", key: "writing" },
  ] as const;

  return (
    <header className="site-header" id="top">
      {current === "home" ? (
        <h1 className="site-name"><Link href="/">Yohance Pawania</Link></h1>
      ) : (
        <Link className="site-name" href="/">Yohance Pawania</Link>
      )}
      <nav className="site-nav" aria-label="Main navigation">
        {links.map((link) => (
          <Link key={link.key} href={link.href} aria-current={current === link.key ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
