import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import type { Booking, BookingScope } from "@/Apis/Booking/types"
import { onImageError, rupees, serviceImage, serviceTitle } from "../Courses/serviceUtils"
import { orderDate, paymentLabel, statusClass } from "../Order/orderStatus"
import { serviceNames, STATUS_LABEL, statusTone, STEPS, visitLabel } from "./bookingFlow"
import "./booking.css"

/** What the customer should know or do next. The button always opens the booking. */
const nextStep = (b: Booking): { text: string; button: string; urgent?: boolean } => {
    if (b.status === "closed") return { text: "Old order from before our cleaning service. Payment and invoice only.", button: "View order" }
    if (b.status === "cancelled" || b.paymentStatus === "cancelled") return { text: "This booking was cancelled.", button: "View booking" }
    if (b.paymentStatus === "pending") return { text: "You can choose a visit time once the payment goes through.", button: "View booking" }
    const who = b.employee?.name ?? "Our employee"
    switch (b.status) {
        case "needs_schedule": return { text: "Paid. Now choose the date, time and address for your visit.", button: "Choose a time", urgent: true }
        case "requested": return { text: "We are checking staff for this time and will confirm it.", button: "View visit" }
        case "confirmed": return { text: `${who} will come at this time.`, button: "View visit" }
        case "on_the_way": return { text: `${who} is on the way to you.`, button: "Track visit", urgent: true }
        case "in_progress": return { text: "Work is going on at your address.", button: "Track work", urgent: true }
        default: return { text: "Work is finished. Check the before and after photos.", button: "See photos" }
    }
}

/** Six short bars, one for each step from payment to finished work. */
export function StepBar({ booking }: { booking: Booking }) {
    const step = STEPS.findIndex((s) => s.status === booking.status) + 1
    if (booking.paymentStatus !== "completed" || step === 0) return null
    return (
        <div className="bk-bar">
            <div aria-hidden>{STEPS.map((s, i) => <i key={s.status} className={i < step ? "on" : ""} />)}</div>
            <span>Step {step} of {STEPS.length}: {STEPS[step - 1].label}</span>
        </div>
    )
}

export function BookingCard({ booking: b, scope }: { booking: Booking; scope: BookingScope }) {
    const mine = scope === "mine"
    const next = nextStep(b)
    const more = b.services.length - 1
    const facts = [
        { label: "Visit", value: visitLabel(b) },
        { label: "Address", value: b.visit?.address },
        { label: "Customer", value: !mine && b.customer.name },
        { label: "Phone at site", value: scope === "assigned" && b.visit?.phone },
        { label: "Employee", value: scope !== "assigned" && b.employee?.name },
        { label: "Booked on", value: scope !== "assigned" && orderDate(b.created_at) },
    ].filter((f) => f.value)

    return (
        <article className="bk-card">
            <div className="bk-card-pic">
                <img src={serviceImage(b.services[0]?.image)} onError={onImageError} alt="" loading="lazy" />
                {more > 0 && <span>+{more} more</span>}
            </div>
            <div className="bk-card-body">
                <div className="bk-card-top">
                    <div>
                        <h2>
                            <Link to="/booking/$orderId" params={{ orderId: String(b.orderId) }}>{serviceNames(b)}</Link>
                            {b.sample && <span className="bk-sample">Sample</span>}
                        </h2>
                        <span className="pb-muted">Booking #{b.orderId}{b.invoice_no && `, invoice ${b.invoice_no}`}</span>
                    </div>
                    <span className={`pb-status ${statusTone(b.status)}`} style={{ textTransform: "none" }}>
                        {b.paymentStatus === "pending" && b.status !== "closed" ? "Payment pending" : STATUS_LABEL[b.status]}
                    </span>
                </div>
                <dl className="bk-card-facts">
                    {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
                </dl>
                {mine && <StepBar booking={b} />}
                <div className="bk-card-foot">
                    {scope !== "assigned" && <strong>{rupees(b.totalAmount)} <small>incl. GST</small></strong>}
                    {mine && <p>{next.text}</p>}
                    {/* The title link covers the whole card, so this is only its visible label. */}
                    <span className={`pb-btn pb-btn-sm ${mine && next.urgent ? "pb-btn-main" : "pb-btn-line"}`} aria-hidden>
                        {mine ? next.button : scope === "assigned" ? "Open job" : "Open booking"} <ArrowRight size={16} />
                    </span>
                </div>
            </div>
        </article>
    )
}

/** Plain paid order, used while the booking endpoints are off. */
export function OrderCard({ order: o }: { order: any }) {
    const services: any[] = o.ordered_courses ?? []
    return (
        <article className="bk-card">
            <div className="bk-card-pic">
                <img src={serviceImage(services[0]?.image)} onError={onImageError} alt="" loading="lazy" />
                {services.length > 1 && <span>+{services.length - 1} more</span>}
            </div>
            <div className="bk-card-body">
                <div className="bk-card-top">
                    <div>
                        <h2>
                            <Link to="/booking/$orderId" params={{ orderId: String(o.orderId) }}>
                                {services.map(serviceTitle).join(", ") || "Service"}
                            </Link>
                        </h2>
                        <span className="pb-muted">Booking #{o.orderId}{o.invoice?.invoice_no && `, invoice ${o.invoice.invoice_no}`}</span>
                    </div>
                    <span className={`pb-status ${statusClass(o.status)}`}>{paymentLabel(o.status)}</span>
                </div>
                <dl className="bk-card-facts"><div><dt>Booked on</dt><dd>{orderDate(o.created_at)}</dd></div></dl>
                <div className="bk-card-foot">
                    <strong>{rupees(o.totalAmount)} <small>incl. GST</small></strong>
                    <span className="pb-btn pb-btn-sm pb-btn-line" aria-hidden>View booking <ArrowRight size={16} /></span>
                </div>
            </div>
        </article>
    )
}
