import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";
import TextLink from "./components/text-link";

export default function Home() {
  return (
    <div className="site-shell home-shell">
      <SiteHeader current="home" />
      <main className="home-content">
        <section className="home-section" aria-labelledby="currently-title">
          <h2 id="currently-title">currently</h2>
          <div className="section-lines">
            <p>cs @ uwaterloo.</p>
            <p>interested in ml (inference, post-training, and interpretability) and embedded systems.</p>
          </div>
        </section>

        <section className="home-section" aria-labelledby="recently-title">
          <h2 id="recently-title">recently</h2>
          <div className="section-lines">
            <p>built embedded telemetry software [and played with humanoid robots] @ <TextLink href="https://www.geotab.com">geotab</TextLink></p>
            <p>interned at <TextLink href="https://www.sunnybrook.ca">sunnybrook</TextLink>, where i designed pcbs, wrote embedded software, and built ml-based fault localization for hardware systems</p>
            <p>organized canada&apos;s largest high school <TextLink href="https://2025.eurekahacks.ca/">hackathon</TextLink></p>
            <p>built modular e-bike conversion kits [backed by <TextLink href="https://www.bloomberg.org">bloomberg philanthropies</TextLink>]</p>
            <p>led firmware development for my school&apos;s electric racekart team</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
