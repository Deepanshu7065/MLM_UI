import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { ServiceGrid } from "@/components/Courses/ServiceGrid";
import { rupees } from "@/components/Courses/serviceUtils";
import { useServices } from "@/hooks/courseApi";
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
  { name: "Homes", desc: "One-time or monthly cleaning for flats and houses, and water tanks too.", image: "/assets/cleaning/homes.webp", alt: "Clean modern home kitchen" },
  { name: "PGs", desc: "Daily housekeeping for rooms, washrooms and shared areas.", image: "/assets/cleaning/pgs.webp", alt: "Neatly made bed with folded towels" },
  { name: "Offices", desc: "Regular upkeep and maintenance, with staff on site if you need them.", image: "/assets/cleaning/offices.webp", alt: "Office with rows of tidy desks" },
  { name: "Schools", desc: "Classrooms, corridors and washrooms kept clean through the week.", image: "/assets/cleaning/schools.webp", alt: "Clean, empty classroom" },
];

const AREAS = [
  { name: "Kitchens", desc: "Counters, tiles, sink and floor.", image: "/assets/cleaning/kitchen.webp", alt: "Smiling woman cleaning a kitchen counter" },
  { name: "Bathrooms", desc: "Basins, fittings, tiles and toilets.", image: "/assets/cleaning/bathroom.webp", alt: "Gloved hand cleaning a wash basin" },
  { name: "Glass and windows", desc: "Panes, frames and glass doors.", image: "/assets/cleaning/window.webp", alt: "Gloved hand wiping a wet window with a squeegee" },
  { name: "Desks and workspaces", desc: "Tables, screens and shared areas.", image: "/assets/cleaning/desk.webp", alt: "Person spraying and wiping a wooden desk" },
];

const PROMISES = [
  "You see the price before you pay",
  "You pick the day and time of the visit",
  "Tell us within 24 hours if we missed anything",
]

const REASONS = [
  { title: "You know the charges first", desc: "Scope, price and applicable GST are confirmed before any work starts." },
  { title: "One firm for everything", desc: "Housekeeping, cleaning, tanks, office upkeep and staff, all from the same people." },
  { title: "We come back if it is not right", desc: "Report a problem within 24 hours and we will arrange rework where justified." },
];

const STEPS = [
  { title: "Tell us what you need", desc: "Call or send an enquiry with your location and the service you want." },
  { title: "Get a quotation", desc: "We look at the size of the place and the work, then confirm the scope and charges." },
  { title: "We do the work", desc: "Our staff come at the agreed time. Check the work and tell us if anything was missed." },
];

const FAQS = [
  { q: "Which areas do you serve?", a: "We are based in Bhondsi and work in Gurugram. Call us with your location and we will confirm if we can reach you." },
  { q: "How much does it cost?", a: "It depends on the service, the size of the place and how often you need us. We confirm the charges and GST in a quotation." },
  { q: "Can I book just one visit?", a: "Yes. You can take a single clean when you need it, or a monthly plan." },
  { q: "How do I pay?", a: "Payments can be made online." },
  { q: "What if I cancel?", a: "Cancel within 24 hours of payment, before work has started, and we refund your amount less a 2% platform fee. Once work has started, the payment is non-refundable." },
  { q: "What if I am not happy with the work?", a: "Tell us within 24 hours of the service. We will arrange rework where justified." },
];

function RouteComponent() {
  const prices = (useServices().data?.courses ?? []).map((s: any) => Number(s.price)).filter((p: number) => p > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  const top = useRef<HTMLElement>(null);
  const [pastTop, setPastTop] = useState(false);

  // The booking bar appears once the buttons at the top have scrolled away.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setPastTop(!e.isIntersecting));
    if (top.current) seen.observe(top.current);
    return () => seen.disconnect();
  }, []);

  return (
    <div className="pb">
      <section className="pb-hero hm-top" ref={top}>
        <div className="pb-hero-grid">
          <div className="pb-hero-copy">
            <h1>
              <span className="web-only">{COMPANY.tagline}</span>
              <span className="mob-only">Home and office cleaning in Gurugram</span>
            </h1>
            <p className="mob-only">{from > 0 && <><strong>From {rupees(from)}</strong> including GST. </>}Choose a service and book online.</p>
            <p className="web-only">Housekeeping, cleaning and manpower solutions for homes, PGs, offices and schools.</p>
            <div className="pb-actions">
              <Link className="pb-btn pb-btn-main mob-only" to="/services">Book now</Link>
              <a className="pb-btn pb-btn-main hm-call" href={COMPANY.phones[0].href}>
                <Phone size={18} aria-hidden /> Call now
              </a>
              <Link className="pb-btn pb-btn-ghost web-only" to="/contact">Get a quotation</Link>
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

      <section className="hm-book mob-only" aria-labelledby="hm-book-title">
        <div className="pb-wrap">
          <div className="hm-book-head">
            <h2 id="hm-book-title">Book your cleaning</h2>
            <Link className="pb-link" to="/services">See all <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <ServiceGrid
            phone="swipe"
            detailPath="/services/$id"
            action={(s) => (
              <Link className="pb-btn pb-btn-main pb-btn-sm" to="/services/$id" params={{ id: String(s.id) }} aria-label={`Book ${s.course_name}`}>Book</Link>
            )}
          />
          <ul className="hm-promise">
            {PROMISES.map((p) => <li key={p}><Check size={18} aria-hidden /> {p}</li>)}
          </ul>
        </div>
      </section>

      <section className="hm-facts" aria-label="At a glance">
        <dl className="pb-wrap">
          <div><dt>Where we work</dt><dd>Gurugram, Haryana</dd></div>
          <div><dt>What you can take</dt><dd>One visit, a monthly plan or staff</dd></div>
          <div><dt>Charges</dt><dd>Confirmed before work starts</dd></div>
          <div><dt>Call us</dt><dd>{COMPANY.phones.map((p) => <a key={p.href} href={p.href} style={{ display: "block" }}>{p.display}</a>)}</dd></div>
        </dl>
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
                  <p><strong>Suits:</strong> {s.suits}</p>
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
        <div className="pb-wrap pb-split">
          <img src="/assets/cleaning/housekeepers.webp" alt="Two smiling housekeepers in uniform" loading="lazy" />
          <div>
            <h2>Why book with us</h2>
            <div className="pb-rows" style={{ margin: "1.5rem 0" }}>
              {REASONS.map((r) => (
                <div key={r.title}>
                  <h3>{r.title}</h3>
                  <p>{r.desc}</p>
                </div>
              ))}
            </div>
            <Link className="pb-link" to="/about">More about us <ArrowRight size={16} aria-hidden /></Link>
          </div>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap">
          <div className="pb-head">
            <h2>What we clean</h2>
            <p>Tell us which areas matter most. The exact scope is agreed with you before work starts.</p>
          </div>
          <div className="hm-areas">
            {AREAS.map((a) => (
              <figure key={a.name}>
                <img src={a.image} alt={a.alt} loading="lazy" />
                <figcaption><strong>{a.name}</strong><span>{a.desc}</span></figcaption>
              </figure>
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
                <p>{p.desc}</p>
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

      <section className="pb-section pb-alt">
        <div className="pb-wrap pb-split hm-online">
          <div>
            <h2>Already know what you need?</h2>
            <p className="pb-lead">See our listed services with prices, time on site and staff. Log in, add them to your cart and pay online.</p>
            <div className="pb-actions" style={{ marginTop: "1.5rem" }}>
              <Link className="pb-btn pb-btn-main" to="/services">See services and prices</Link>
            </div>
          </div>
          <img src="/assets/cleaning/glass-doors.webp" alt="Cleaner in red overalls washing tall glass doors" loading="lazy" />
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap hm-faq">
          <h2>Common questions</h2>
          <div className="pb-rows">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CallBand />
      <Footer />
      {pastTop && (
        <div className="hm-bar mob-only">
          <div><strong>Book your cleaning</strong>{from > 0 && <small>From {rupees(from)}, including GST</small>}</div>
          <Link className="pb-btn pb-btn-main pb-btn-sm" to="/services">Book now</Link>
        </div>
      )}
    </div>
  );
}
