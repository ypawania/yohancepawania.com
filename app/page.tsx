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
            <p>telemetry software and humanoid robots at <TextLink href="https://www.geotab.com">geotab</TextLink></p>
            <p>pcbs, embedded software, and ml-based fault localization for hardware systems used in <TextLink href="https://research.sunnybrook.ca/facilities-and-research-groups/focused-ultrasound/">non-invasive brain surgery</TextLink> at 17</p>
            <p>raised $45,000 for canada&apos;s largest high school <TextLink href="https://2025.eurekahacks.ca/">hackathon</TextLink></p>
            <p>built electric go karts, robots, drones, ebikes, set up home servers, taught myself assembly, and wrote compilers for fun in high school</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
