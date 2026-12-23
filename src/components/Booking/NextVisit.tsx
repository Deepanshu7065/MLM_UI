import { Link } from "@tanstack/react-router"
import { useBookings } from "@/hooks/booking"
import { serviceNames, STATUS_LABEL, statusTone, visitLabel } from "./bookingFlow"
import "./booking.css"

/** The one booking that needs the customer's attention first. */
export function NextVisit() {
    const { data = [] } = useBookings("mine")
    const open = data.filter((b) => b.paymentStatus === "completed" && !["completed", "cancelled", "closed"].includes(b.status))
    const scheduled = open.filter((b) => b.visit).sort((a, b) => a.visit!.date.localeCompare(b.visit!.date))
    const booking = scheduled[0] ?? open[0]
    if (!booking) return null

    return (
        <section className="pb-block">
            <div className="pb-top"><h2>Next visit</h2></div>
            <div className="pb-panel pb-card-head">
                <div>
                    <h3>{serviceNames(booking)}{booking.sample && <span className="bk-sample">Sample</span>}</h3>
                    <p className="pb-muted">{visitLabel(booking)}</p>
                </div>
                <div className="pb-actions" style={{ alignItems: "center" }}>
                    {booking.visit && <span className={`pb-status ${statusTone(booking.status)}`} style={{ textTransform: "none" }}>{STATUS_LABEL[booking.status]}</span>}
                    <Link className="pb-btn pb-btn-main pb-btn-sm" to="/booking/$orderId" params={{ orderId: String(booking.orderId) }}>
                        {booking.visit ? "View visit" : "Choose a time"}
                    </Link>
                </div>
            </div>
        </section>
    )
}
