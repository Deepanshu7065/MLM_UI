import { createFileRoute } from '@tanstack/react-router'
import { Mail, MapPin, Phone } from 'lucide-react'
import { ContactForm } from '@/components/contact/contactForm'
import { Footer } from '@/hooks/footer'
import { COMPANY, MAP_URL } from '@/components/public/siteInfo'
import '@/components/public/public.css'

export const Route = createFileRoute('/_public/contact')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="pb">
      <section className="pb-banner">
        <img src="/assets/cleaning/contact.webp" alt="" />
        <div className="pb-wrap">
          <h1>Contact us</h1>
          <p>Call us or send your requirement, and we will share a quotation.</p>
          <div className="pb-actions mob-only">
            <a className="pb-btn pb-btn-main" href={COMPANY.phones[0].href}><Phone size={18} aria-hidden /> Call now</a>
            <a className="pb-btn pb-btn-line" href={`mailto:${COMPANY.email}`}><Mail size={18} aria-hidden /> Email us</a>
          </div>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-wrap pb-contact">
          <div>
            <h2>Talk to us</h2>
            <dl className="pb-rows">
              <div>
                <dt><Phone size={18} aria-hidden /> Phone</dt>
                {COMPANY.phones.map((p) => (
                  <dd key={p.href}><a href={p.href}>{p.display}</a></dd>
                ))}
              </div>
              <div>
                <dt><Mail size={18} aria-hidden /> Email</dt>
                <dd><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd>
              </div>
              <div>
                <dt><MapPin size={18} aria-hidden /> Address</dt>
                <dd>{COMPANY.address}</dd>
                <dd>
                  <a className="pb-link" href={MAP_URL} target="_blank" rel="noopener noreferrer">
                    Open in Google Maps
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <ContactForm />
        </div>
      </section>

      <Footer />
    </div>
  )
}
