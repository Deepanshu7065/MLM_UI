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
          <a className="pb-btn pb-btn-main" href={COMPANY.phones[0].href}>
            <Phone size={18} aria-hidden /> Call {COMPANY.phones[0].display}
          </a>
          <Link className="pb-btn pb-btn-ghost" to="/contact">Send an enquiry</Link>
        </div>
      </div>
    </section>
  )
}
