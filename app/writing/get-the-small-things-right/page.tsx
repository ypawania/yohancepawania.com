import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";

export const metadata: Metadata = {
  title: "Get the small things right | Yohance Pawania",
  alternates: { canonical: "/writing/get-the-small-things-right" },
};

const article = "I strongly believe you should hold yourself to high standards. Get the small things right. Making your bed, remembering people's names, not mixing up 'they're and 'their'; these things seem inconsequential in the long run but the thing is, the small things are easy to get right. It's only a few seconds of extra work. If you can't even get the small things right, what does that say about you as a person? Can you be trusted to get the big, hard things right? Wakling around with your sholeaces untied, not adjusting your everyday watch to dst for days after the switch, saving your common app essay as 'comon app esay', these are all examples of this. Hold yourself to high standards, even with the small things, because its the small things that add up!";

export default function GetTheSmallThingsRightPage() {
  return (
    <div className="site-shell">
      <SiteHeader current="writing" />
      <main className="page-content">
        <Link className="back-link" href="/writing">← Writing</Link>
        <article className="writing-article">
          <h1 className="page-title">Get the small things right</h1>
          <p>{article}</p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
