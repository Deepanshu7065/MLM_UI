import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { Footer } from "@/hooks/footer";
import { CallBand } from "@/components/public/CallBand";
import { COMPANY, SERVICES } from "@/components/public/siteInfo";
import "@/components/public/public.css";

export const Route = createFileRoute("/_public/home")({
  beforeLoad: () => {
    const auth = localStorage.getItem("token") || "";
    if (auth) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: RouteComponent,
});

const PLACES = [
  { name: "Homes", image: "/assets/cleaning/homes.webp", alt: "Clean modern home kitchen" },
  { name: "PGs", image: "/assets/cleaning/pgs.webp", alt: "Neatly made bed with folded towels" },
  { name: "Offices", image: "/assets/cleaning/offices.webp", alt: "Office with rows of tidy desks" },
  { name: "Schools", image: "/assets/cleaning/schools.webp", alt: "Clean, empty classroom" },
];

const STEPS = [
  { title: "Tell us what you need", desc: "Call or send an enquiry with your location and the service you want." },
  { title: "Get a quotation", desc: "We confirm the scope, charges and applicable GST before any work starts." },
  { title: "We do the work", desc: "Something not right? Report it within 24 hours and we will arrange rework where justified." },
];

function RouteComponent() {
  return (
    <div className="pb">
      <section className="pb-hero">
        <div className="pb-hero-grid">
          <div className="pb-hero-copy">
            <h1>{COMPANY.tagline}</h1>
            <p>Housekeeping, cleaning and manpower solutions for homes, PGs, offices and schools.</p>
            <div className="pb-actions">
              <a className="pb-btn pb-btn-main" href={COMPANY.phones[0].href}>
                <Phone size={18} aria-hidden /> Call now
              </a>
              <Link className="pb-btn pb-btn-ghost" to="/contact">Get a quotation</Link>
            </div>
          </div>
          <div className="pb-hero-pic">
            <img
              className="pb-hero-img"
              src="/assets/cleaning/hero.webp"
              alt="Cleaner in yellow gloves vacuuming an office floor"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      <section className="pb-section" id="services">
        <div className="pb-wrap">
          <div className="pb-head">
            <h2>Our services</h2>
            <p>Book a one-time clean, a monthly plan or trained staff for your site.</p>
          </div>
          <div className="pb-services">
            {SERVICES.map((s) => (
              <article key={s.title} className="pb-card">
                <div className="pb-card-pic">
                  <img src={s.image} alt={s.alt} loading="lazy" />
                </div>
                <div className="pb-card-body">
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <Link className="pb-link" to="/contact" aria-label={`Enquire about ${s.title}`}>
                    Enquire <ArrowRight size={16} aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-section pb-alt">
        <div className="pb-wrap">
          <div className="pb-head">
            <h2>Places we look after</h2>
          </div>
          <div className="pb-places">
            {PLACES.map((p) => (
              <figure key={p.name}>
                <img src={p.image} alt={p.alt} loading="lazy" />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap">
          <div className="pb-head">
            <h2>How it works</h2>
          </div>
          <ol className="pb-steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CallBand />
      <Footer />
    </div>
  );
}
