import { Link } from "@tanstack/react-router"
import { bookingMode } from "@/hooks/booking"
import { COMPANY } from "@/components/public/siteInfo"
import "@/components/public/public.css"
import "./booking.css"

const STEPS = [
    { title: "Choose services", desc: "Add one or more services to your cart." },
    { title: "Pay online", desc: "The price you see already includes GST. Your invoice is saved with the booking." },
    ...(bookingMode === "off"
        ? [
            { title: "Tell us when", desc: "Raise a ticket with your booking number, address and the time that suits you." },
            { title: "We do the work", desc: "Check the work and tell us if anything was missed." },
        ]
        : [
            { title: "Pick a visit time", desc: "Choose a day from Monday to Saturday, a time slot and the address." },
            { title: "Follow the work", desc: "See who is coming, the status, and photos from before and after." },
        ]),
]

export function HowBookingWorks() {
    return (
        <section className="pb-block">
            <div className="pb-top"><h2>How booking works</h2></div>
            <ol className="pb-steps bk-how">
                {STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.desc}</p></li>)}
            </ol>
        </section>
    )
}

export function GoodToKnow() {
    return (
        <section className="pb-block bk-know">
            <img src="/assets/cleaning/equipment.webp" alt="" loading="lazy" />
            <div>
                <h2>Good to know</h2>
                <dl>
                    <div><dt>Cancelling</dt><dd>Cancel within 24 hours of payment, before work starts, and we refund you less a 2% platform fee. After work starts there is no refund.</dd></div>
                    <div><dt>Not happy with the work?</dt><dd>Tell us within 24 hours of the service. We will arrange rework where justified.</dd></div>
                    <div><dt>Need something different?</dt><dd>For a large site, a monthly plan or staff, ask us for a quotation.</dd></div>
                </dl>
                <div className="pb-actions">
                    <Link className="pb-btn pb-btn-line pb-btn-sm" to={localStorage.getItem("token") ? "/mycontact" : "/contact"}>Ask a question</Link>
                    {COMPANY.phones.map((p) => <a key={p.href} className="pb-btn pb-btn-line pb-btn-sm" href={p.href}>Call {p.display}</a>)}
                </div>
            </div>
        </section>
    )
}
