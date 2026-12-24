import { Link } from "@tanstack/react-router"
import { Phone } from "lucide-react"
import { COMPANY } from "./siteInfo"

export function CallBand() {
  return (
    <section className="pb-call">
      <div className="pb-wrap">
        <div>
          <h2>Need cleaning or staff?</h2>
          <p>Tell us about your space and we will confirm the scope and charges in a quotation.</p>
        </div>
        <div className="pb-actions">
          {COMPANY.phones.map((p) => (
            <a key={p.href} className="pb-btn pb-btn-main" href={p.href}>
              <Phone size={18} aria-hidden /> {p.display}
            </a>
          ))}
          <Link className="pb-btn pb-btn-ghost" to="/contact">Send an enquiry</Link>
        </div>
      </div>
    </section>
  )
}
