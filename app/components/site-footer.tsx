import CopyEmailLink from "./copy-email-link";

const webringUrl = "https://cs.uwatering.com/#https://yohancepawania.com";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-links">
        <CopyEmailLink />
        <a href="https://github.com/ypawania" target="_blank" rel="noopener noreferrer">github</a>
        <a href="https://www.linkedin.com/in/yohance-pawania-30aa902a4/" target="_blank" rel="noopener noreferrer">linkedin</a>
        <a href="https://x.com/ypawania_" target="_blank" rel="noopener noreferrer">twitter</a>
      </div>
      <nav className="webring-links" aria-label="UW CS Webring">
        <a href={`${webringUrl}?nav=prev`} aria-label="Previous UW CS Webring site">←</a>
        <a href={webringUrl} target="_blank" rel="noopener noreferrer">uw cs webring</a>
        <a href={`${webringUrl}?nav=next`} aria-label="Next UW CS Webring site">→</a>
      </nav>
    </footer>
  );
}
