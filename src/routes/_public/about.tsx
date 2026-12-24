import { createFileRoute, Link } from '@tanstack/react-router'
import { Phone } from 'lucide-react'
import { Footer } from '@/hooks/footer'
import { bookingMode } from '@/hooks/booking'
import { CallBand } from '@/components/public/CallBand'
import { COMPANY, MAP_URL, SERVICES } from '@/components/public/siteInfo'
import '@/components/public/public.css'

export const Route = createFileRoute('/_public/about')({
  component: RouteComponent,
})

const img = (name: string) => `/assets/cleaning/${name}.webp`

const FOCUS = [
  {
    title: 'Hygiene',
    desc: 'Clean should mean safe to live and work in. That applies to floors and washrooms, and to the tank your water comes from.',
    image: img('bathroom'),
    alt: 'Gloved hand wiping a white washbasin',
  },
  {
    title: 'Punctuality',
    desc: 'Offices open, classes start and tenants move in on time. Our staff are expected to be there when agreed.',
    image: img('equipment'),
    alt: 'Cleaning crew standing with a floor machine',
  },
  {
    title: 'Service quality',
    desc: 'If something is not right, tell us within 24 hours of the service. We will arrange rework where justified.',
    image: img('window'),
    alt: 'Squeegee clearing soapy water from a window',
  },
]

// Same order as SERVICES.
const WORK = [
  {
    title: 'Housekeeping',
    desc: 'Daily upkeep, so rooms, floors and shared areas stay clean through the week and not only after a big clean.',
    image: img('kitchen'),
    alt: 'Smiling housekeeper washing up at a kitchen sink',
  },
  {
    title: 'Cleaning services',
    desc: 'Take a monthly plan, or call us only when you need it, such as before guests arrive or after a tenant leaves.',
    image: img('cleaning'),
    alt: 'Living room floor being mopped',
  },
  {
    title: 'Water tank cleaning',
    desc: 'Safe and hygienic cleaning for the tank that supplies your kitchen and bathrooms.',
    image: img('water-tank'),
    alt: 'Two water tanks on a rooftop',
  },
  {
    title: 'Office maintenance',
    desc: 'Desks, floors and common areas kept clean and in order, so your team can get on with work.',
    image: img('desk'),
    alt: 'Person wiping down a wooden desk with a cloth and spray',
  },
  {
    title: 'Manpower services',
    desc: 'Trained staff for your site. Tell us how many people you need and for what work.',
    image: img('manpower'),
    alt: 'Three uniformed cleaners with their equipment',
  },
]

const PROMISES = [
  { title: 'Charges agreed first', desc: 'Scope, price and applicable GST are confirmed in a quotation or agreement.' },
  ...(bookingMode === 'live'
    ? [{ title: 'Photos of the work', desc: 'For online bookings, our employee adds before and after photos that you can see in your account.' }]
    : []),
  { title: 'A clear refund rule', desc: 'Cancel within 24 hours of payment, before work starts, and we refund you less a 2% platform fee.' },
  { title: 'Your details stay private', desc: 'We collect only what we need to serve you, and we do not sell it.' },
]

function RouteComponent() {
  return (
    <div className="pb">
      <section className="pb-banner">
        <img src={img('about')} alt="" />
        <div className="pb-wrap">
          <h1>About us</h1>
          <p>A Gurugram-based facility services firm for homes, PGs, offices and schools.</p>
          <div className="pb-actions mob-only">
            <a className="pb-btn pb-btn-main" href={COMPANY.phones[0].href}><Phone size={18} aria-hidden /> Call now</a>
            <Link className="pb-btn pb-btn-line" to="/contact">Get a quotation</Link>
          </div>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap pb-split">
          <div>
            <h2>Cleaning, housekeeping and staff from one local team</h2>
            <p className="pb-lead">
              DM Advance Tech provides reliable housekeeping, cleaning and manpower support across
              Gurugram, with a focus on hygiene, punctuality and service quality.
            </p>
            <p className="pb-lead">
              Some customers need one flat cleaned before moving in. Others need staff on site every
              day. We work out what your place needs, agree the charges with you, and then do the work.
            </p>
          </div>
          <img src={img('glass-doors')} alt="Uniformed cleaner washing tall glass doors in a modern home" />
        </div>
      </section>

      <section className="pb-section pb-alt">
        <div className="pb-wrap">
          <div className="pb-head"><h2>What we focus on</h2></div>
          <div className="ab-focus">
            {FOCUS.map((f) => (
              <article key={f.title}>
                <img src={f.image} alt={f.alt} loading="lazy" />
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap">
          <div className="pb-head"><h2>The work we do</h2></div>
          <div className="ab-work">
            {WORK.map((s, i) => (
              <article key={s.title}>
                <img src={s.image} alt={s.alt} loading="lazy" />
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <p><strong>Suits:</strong> {SERVICES[i].suits}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-section pb-alt">
        <div className="pb-wrap pb-split" style={{ alignItems: 'start' }}>
          <div>
            <h2>What you can expect from us</h2>
            <div className="pb-rows" style={{ marginTop: '1.5rem' }}>
              {PROMISES.map((p) => (
                <div key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              ))}
            </div>
            <Link className="pb-link" style={{ marginTop: '1rem' }} to="/refund-policy">Read the refund policy</Link>
          </div>
          <div>
            <h2>Where to find us</h2>
            <div className="pb-rows" style={{ marginTop: '1.5rem' }}>
              <div>
                <h3>Office</h3>
                <p>{COMPANY.address}</p>
                <a className="pb-link" href={MAP_URL} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
              </div>
              <div>
                <h3>Phone</h3>
                {COMPANY.phones.map((p) => <p key={p.href}><a href={p.href}>{p.display}</a></p>)}
              </div>
              <div>
                <h3>Email</h3>
                <p><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CallBand />
      <Footer />
    </div>
  )
}
