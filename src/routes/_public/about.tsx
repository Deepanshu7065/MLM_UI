import { createFileRoute } from '@tanstack/react-router'
import { Footer } from '@/hooks/footer'
import { CallBand } from '@/components/public/CallBand'
import { SERVICES } from '@/components/public/siteInfo'
import '@/components/public/public.css'

export const Route = createFileRoute('/_public/about')({
  component: RouteComponent,
})

const FOCUS = [
  { title: 'Hygiene', desc: 'Safe, hygienic cleaning, from floors and rooms to water tanks.' },
  { title: 'Punctuality', desc: 'Your staff and cleaning visits, on time.' },
  { title: 'Service quality', desc: 'Report a problem within 24 hours and we will arrange rework where justified.' },
]

function RouteComponent() {
  return (
    <div className="pb">
      <section className="pb-banner">
        <img src="/assets/cleaning/about.webp" alt="" />
        <div className="pb-wrap">
          <h1>About us</h1>
          <p>A Gurugram-based facility services firm for homes, PGs, offices and schools.</p>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap pb-split">
          <div>
            <h2>Reliable cleaning, housekeeping and manpower</h2>
            <p className="pb-lead">
              DM Advance Tech is a Gurugram-based facility services firm. We provide reliable
              housekeeping, cleaning and manpower support, with a focus on hygiene, punctuality and
              service quality.
            </p>
          </div>
          <img
            src="/assets/cleaning/manpower.webp"
            alt="Three uniformed cleaners with their equipment"
          />
        </div>
      </section>

      <section className="pb-section pb-alt">
        <div className="pb-wrap pb-split" style={{ alignItems: 'start' }}>
          <div>
            <h2>What we focus on</h2>
            <div className="pb-rows" style={{ marginTop: '1.5rem' }}>
              {FOCUS.map((f) => (
                <div key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2>What we do</h2>
            <div className="pb-rows" style={{ marginTop: '1.5rem' }}>
              {SERVICES.map((s) => (
                <div key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CallBand />
      <Footer />
    </div>
  )
}
