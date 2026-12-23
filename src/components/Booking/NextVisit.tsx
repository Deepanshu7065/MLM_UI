import { useBookings } from "@/hooks/booking"
import { BookingCard } from "./BookingCard"

/** The one booking that needs the customer's attention first. */
export function NextVisit() {
    const { data = [] } = useBookings("mine")
    const open = data.filter((b) => b.paymentStatus === "completed" && !["completed", "cancelled", "closed"].includes(b.status))
    const scheduled = open.filter((b) => b.visit).sort((a, b) => a.visit!.date.localeCompare(b.visit!.date))
    const booking = scheduled[0] ?? open[0]
    if (!booking) return null
    const waiting = open.filter((b) => b.status === "needs_schedule" && b !== booking).length

    return (
        <section className="pb-block">
            <div className="pb-top">
                <div>
                    <h2>{booking.visit ? "Next visit" : "Choose your visit time"}</h2>
                    {waiting > 0 && <p>{waiting} more paid {waiting === 1 ? "booking needs" : "bookings need"} a visit time.</p>}
                </div>
            </div>
            <BookingCard booking={booking} scope="mine" />
        </section>
    )
}
