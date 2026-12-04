import type { Metadata } from "next";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Writing | Yohance Pawania",
  description: "Writing by Yohance Pawania.",
  alternates: { canonical: "/writing" },
};

export default function WritingPage() {
  return (
    <div className="site-shell">
      <SiteHeader current="writing" />
      <main className="page-content">
        <h1 className="page-title">writing</h1>
        <p className="writing-empty">No posts yet.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
