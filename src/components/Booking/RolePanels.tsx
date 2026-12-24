import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { MapPin, Phone } from "lucide-react"
import { useBookingAction } from "@/hooks/booking"
import type { Booking, BookingStatus } from "@/Apis/Booking/types"
import { COMPANY } from "../public/siteInfo"
import { canReschedule, visitLabel } from "./bookingFlow"
import { ConfirmForm, ScheduleForm } from "./VisitForms"

function CustomerVisit({ booking }: { booking: Booking }) {
    const [editing, setEditing] = useState(false)
    const needsTime = booking.status === "needs_schedule"

    if (booking.paymentStatus !== "completed") {
        return (
            <section className="pb-panel">
                <h2>{booking.paymentStatus === "pending" ? "Payment pending" : "Booking cancelled"}</h2>
                <p className="pb-muted">You can choose a visit time once a payment goes through.</p>
            </section>
        )
    }

    if (canReschedule(booking) && (needsTime || editing)) {
        return (
            <section className="pb-panel">
                <h2>{needsTime ? "Choose your visit time" : "Change your visit"}</h2>
                <ScheduleForm booking={booking} onDone={() => setEditing(false)} />
                {editing && (
                    <button type="button" className="pb-btn pb-btn-line" style={{ width: "100%", marginTop: "0.75rem" }} onClick={() => setEditing(false)}>
                        Keep current time
                    </button>
                )}
            </section>
        )
    }

    const message: Partial<Record<BookingStatus, string>> = {
        requested: "We are checking staff for this time. The status changes to Confirmed when an employee is assigned.",
        confirmed: `${booking.employee?.name ?? "Our employee"} will come at this time.`,
        on_the_way: `${booking.employee?.name ?? "Our employee"} is on the way to you.`,
        in_progress: "Work is going on at your address.",
        completed: "Work is finished. If something is not right, report it within 24 hours and we will arrange rework where justified.",
        cancelled: "This booking was cancelled.",
    }

    return (
        <section className="pb-panel bk-stack">
            <h2 style={{ marginBottom: 0 }}>{booking.status === "completed" ? "All done" : "Your visit"}</h2>
            {booking.visit && <strong>{visitLabel(booking)}</strong>}
            <p className="pb-muted">{message[booking.status]}</p>
            {canReschedule(booking) && (
                <button type="button" className="pb-btn pb-btn-line" onClick={() => setEditing(true)}>Change time or address</button>
            )}
            <Link className="pb-btn pb-btn-line" to="/mycontact">
                {booking.status === "completed" ? "Report a problem" : "Get help"}
            </Link>
        </section>
    )
}

/** Lets the customer cancel until the employee sets out. */
function CancelBooking({ booking }: { booking: Booking }) {
    const [asking, setAsking] = useState(false)
    const cancel = useBookingAction("cancel", "Booking cancelled")
    if (!canReschedule(booking)) return null
    const inTime = Date.now() - new Date(booking.created_at).getTime() < 24 * 3600_000

    return (
        <section className="pb-panel bk-stack">
            <h2 style={{ marginBottom: 0 }}>Cancel booking</h2>
            <p className="pb-muted">
                {inTime
                    ? "You are within 24 hours of payment, so you get a refund less a 2% platform fee. Approved refunds take up to 7 working days."
                    : <>More than 24 hours have passed since payment, so our refund policy does not cover this booking. Please call <a href={COMPANY.phones[0].href}>{COMPANY.phones[0].display}</a> before you cancel.</>}
            </p>
            {asking ? (
                <>
                    <button type="button" className="pb-btn pb-btn-danger" disabled={cancel.isPending} onClick={() => cancel.mutate([booking.orderId])}>
                        Yes, cancel booking #{booking.orderId}
                    </button>
                    <button type="button" className="pb-btn pb-btn-line" onClick={() => setAsking(false)}>Keep booking</button>
                </>
            ) : (
                <button type="button" className="pb-btn pb-btn-danger" onClick={() => setAsking(true)}>Cancel booking</button>
            )}
        </section>
    )
}

export const CustomerPanel = ({ booking }: { booking: Booking }) => (
    <>
        <CustomerVisit booking={booking} />
        <CancelBooking booking={booking} />
    </>
)

export function EmployeePanel({ booking }: { booking: Booking }) {
    const move = useBookingAction("setStatus", "Status updated")
    const has = (kind: string) => booking.photos.some((p) => p.kind === kind)

    const next: Partial<Record<BookingStatus, { to: BookingStatus; label: string; blocked?: string }>> = {
        confirmed: { to: "on_the_way", label: "I am on the way" },
        on_the_way: { to: "in_progress", label: "Start work", blocked: has("before") ? "" : "Add a before photo to start work." },
        in_progress: { to: "completed", label: "Mark work completed", blocked: has("after") ? "" : "Add an after photo to finish." },
    }
    const step = next[booking.status]

    return (
        <section className="pb-panel bk-stack">
            <h2 style={{ marginBottom: 0 }}>{step ? "Next step" : booking.status === "completed" ? "Job finished" : "No action needed"}</h2>
            {step && (
                <>
                    {step.blocked && <p className="pb-muted">{step.blocked}</p>}
                    <button
                        type="button" className="pb-btn pb-btn-main" disabled={Boolean(step.blocked) || move.isPending}
                        onClick={() => move.mutate([booking.orderId, step.to])}
                    >
                        {step.label}
                    </button>
                </>
            )}
            {booking.visit && booking.status !== "completed" && (
                <>
                    <a className="pb-btn pb-btn-line" href={`tel:${booking.visit.phone}`}><Phone size={17} aria-hidden /> Call customer</a>
                    <a
                        className="pb-btn pb-btn-line" target="_blank" rel="noopener noreferrer"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.visit.address)}`}
                    >
                        <MapPin size={17} aria-hidden /> Directions
                    </a>
                </>
            )}
            {booking.paymentStatus === "completed" && <p className="pb-muted">Paid online. Do not collect cash.</p>}
        </section>
    )
}

export function AdminPanel({ booking }: { booking: Booking }) {
    const [asking, setAsking] = useState(false)
    const cancel = useBookingAction("setStatus", "Booking cancelled")
    const closed = ["completed", "cancelled"].includes(booking.status)
    const canAssign = booking.status === "requested" || booking.status === "confirmed"

    return (
        <>
            <section className="pb-panel">
                <h2>{booking.status === "requested" ? "Confirm this visit" : "Manage visit"}</h2>
                {canAssign ? (
                    <ConfirmForm key={`${booking.visit?.date}${booking.visit?.slot}${booking.employee?.userId}`} booking={booking} />
                ) : (
                    <p className="pb-muted">
                        {booking.status === "needs_schedule"
                            ? "Waiting for the customer to choose a date, time and address."
                            : closed ? "This booking is closed." : "The employee is working on this visit."}
                    </p>
                )}
            </section>
            {!closed && (
                <section className="pb-panel bk-stack">
                    <h2 style={{ marginBottom: 0 }}>Cancel booking</h2>
                    <p className="pb-muted">This does not send a refund. Handle the refund in payments.</p>
                    {asking ? (
                        <>
                            <button
                                type="button" className="pb-btn pb-btn-danger" disabled={cancel.isPending}
                                onClick={() => cancel.mutate([booking.orderId, "cancelled"])}
                            >
                                Yes, cancel booking #{booking.orderId}
                            </button>
                            <button type="button" className="pb-btn pb-btn-line" onClick={() => setAsking(false)}>Keep booking</button>
                        </>
                    ) : (
                        <button type="button" className="pb-btn pb-btn-danger" onClick={() => setAsking(true)}>Cancel booking</button>
                    )}
                </section>
            )}
        </>
    )
}
