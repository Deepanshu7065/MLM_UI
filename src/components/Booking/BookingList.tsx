import { useState, type ReactNode } from "react"
import { useBookings } from "@/hooks/booking"
import type { Booking, BookingScope } from "@/Apis/Booking/types"
import { BookingCard } from "./BookingCard"
import { PreviewBar } from "./PreviewBar"
import "@/components/public/public.css"
import "./booking.css"

type Filter = { label: string; match: (b: Booking) => boolean }

const active = (b: Booking) => !["completed", "cancelled", "closed"].includes(b.status)

const FILTERS: Record<BookingScope, Filter[]> = {
    mine: [
        { label: "Current", match: active },
        { label: "Past", match: (b) => !active(b) },
    ],
    assigned: [
        { label: "To do", match: active },
        { label: "Finished", match: (b) => !active(b) },
    ],
    all: [
        { label: "To confirm", match: (b) => b.status === "requested" },
        { label: "No time chosen", match: (b) => b.status === "needs_schedule" && b.paymentStatus === "completed" },
        { label: "Payment pending", match: (b) => b.paymentStatus === "pending" && b.status !== "closed" },
        { label: "Upcoming", match: (b) => b.status === "confirmed" },
        { label: "Active now", match: (b) => b.status === "on_the_way" || b.status === "in_progress" },
        { label: "Completed", match: (b) => b.status === "completed" },
        { label: "Cancelled", match: (b) => b.status === "cancelled" },
        { label: "Old orders", match: (b) => b.status === "closed" },
        { label: "All", match: () => true },
    ],
}

const visitKey = (b: Booking) => (b.visit ? `${b.visit.date} ${b.visit.slot}` : "9999")

export function BookingList({ scope, title, intro, empty, action }: {
    scope: BookingScope
    title: string
    intro: string
    empty: ReactNode
    action?: ReactNode
}) {
    const { data, isLoading, isError, refetch } = useBookings(scope)
    const [picked, setPicked] = useState<number | null>(null)
    const filters = FILTERS[scope]
    const bookings = data ?? []

    // Open on the first tab that has something in it.
    const firstWithItems = Math.max(0, filters.findIndex((f) => bookings.some(f.match)))
    const index = picked ?? firstWithItems
    const shown = bookings.filter(filters[index].match)
    if (scope === "assigned") shown.sort((a, b) => visitKey(a).localeCompare(visitKey(b)))

    return (
        <div className="pb">
            <div className="pb-wrap pb-app" style={{ maxWidth: "62rem" }}>
                <PreviewBar />
                <div className="pb-top"><div><h1>{title}</h1><p>{intro}</p></div>{action}</div>

                {isLoading ? (
                    <div className="sv-skel" aria-label="Loading bookings" />
                ) : isError && !data ? (
                    <div className="pb-empty">
                        <h2>Bookings did not load</h2>
                        <p>Check your internet connection and try again.</p>
                        <button className="pb-btn pb-btn-main" onClick={() => refetch()}>Try again</button>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="pb-empty">{empty}</div>
                ) : (
                    <>
                        <div className="bk-filters" role="group" aria-label="Filter bookings">
                            {filters.map((f, i) => (
                                <button key={f.label} type="button" aria-pressed={i === index} onClick={() => setPicked(i)}>
                                    {f.label} ({bookings.filter(f.match).length})
                                </button>
                            ))}
                        </div>
                        {shown.length === 0 && <p className="pb-muted">Nothing here right now.</p>}
                        <div className="pb-card-list">
                            {shown.map((b) => <BookingCard key={b.orderId} booking={b} scope={scope} />)}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
