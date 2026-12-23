import { createFileRoute, Link } from '@tanstack/react-router'
import { ServiceGrid } from '@/components/Courses/ServiceGrid'
import { CallBand } from '@/components/public/CallBand'
import { Footer } from '@/hooks/footer'
import '@/components/public/public.css'

export const Route = createFileRoute('/_public/services/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="pb">
      <section className="pb-banner">
        <img src="/assets/cleaning/cleaning.webp" alt="" />
        <div className="pb-wrap">
          <h1>Book a service</h1>
          <p>Choose a service, log in and pay online.</p>
        </div>
      </section>
      <section className="pb-section">
        <div className="pb-wrap">
          <ServiceGrid
            detailPath="/services/$id"
            action={() => <Link className="pb-btn pb-btn-main pb-btn-sm" to="/sign-in">Log in to book</Link>}
          />
        </div>
      </section>
      <CallBand />
      <Footer />
    </div>
  )
}
