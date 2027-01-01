import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Writing | Yohance Pawania",
  description: "Writing by Yohance Pawania.",
  alternates: { canonical: "/writing" },
};

export default function WritingPage() {
  return (
    <div className="site-shell centered-shell">
      <SiteHeader current="writing" />
      <main className="writing-index">
        <h1 className="page-title">writing</h1>
        <p><Link className="inline-link" href="/writing/get-the-small-things-right">Get the small things right</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
