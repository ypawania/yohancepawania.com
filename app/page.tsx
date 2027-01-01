import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";
import HomeContent from "./components/home-content";

export default function Home() {
  return (
    <div className="site-shell home-shell">
      <SiteHeader current="home" />
      <main className="home-content">
        <HomeContent />
      </main>
      <SiteFooter />
    </div>
  );
}
