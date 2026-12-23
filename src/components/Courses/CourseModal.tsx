import { useState } from "react"
import { Link, useParams } from "@tanstack/react-router"
import { ArrowLeft, Pencil } from "lucide-react"
import { bookingMode } from "@/hooks/booking"
import { calculateGSTDetails } from "@/lib/gstUtils"
import { SLOTS } from "../Booking/bookingFlow"
import { GoodToKnow, HowBookingWorks } from "../Booking/BookingGuide"
import { BookButton, CartBar } from "./CartControls"
import { ServiceGrid } from "./ServiceGrid"
import { useGetSingleCourseApi } from "@/hooks/courseApi"
import { EditCourseModal } from "./EditCourseModal"
import { hours, onImageError, rupees, serviceImage, useCartToggle, useIsAdmin } from "./serviceUtils"
import "@/components/public/public.css"

export const ViewOpenCourseDetails = () => {
    const { id = "" } = useParams({ strict: false }) as { id?: string }
    const loggedIn = Boolean(localStorage.getItem("token"))
    const listPath = loggedIn ? "/book-service" : "/services"

    const [isEditing, setIsEditing] = useState(false)
    const isAdmin = useIsAdmin()
    const { data, isLoading } = useGetSingleCourseApi({ id })
    const { isInCart, toggle, isPending } = useCartToggle()
    const service = data?.course

    if (isLoading) {
        return (
            <div className="pb"><div className="pb-wrap pb-app"><div className="sv-skel" aria-label="Loading service" /></div></div>
        )
    }

    if (!service) {
        return (
            <div className="pb">
                <div className="pb-wrap pb-app">
                    <div className="pb-empty">
                        <h1>Service not found</h1>
                        <p>It may have been removed. See what else you can book.</p>
                        <Link className="pb-btn pb-btn-main" to={listPath}>All services</Link>
                    </div>
                </div>
            </div>
        )
    }

    const added = isInCart(service.id)
    const gst = calculateGSTDetails(Number(service.price) || 0, false)
    const facts = [
        { label: "Time on site", value: hours(service.duration) },
        { label: "Staff", value: Number(service.lesson) > 0 ? String(service.lesson) : "" },
        { label: "Price before GST", value: rupees(gst.subtotal) },
        { label: "GST (18%)", value: rupees(gst.gstAmount) },
    ].filter((f) => f.value)

    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <div className="pb-top">
                    <Link className="pb-link" to={listPath}><ArrowLeft size={16} aria-hidden /> All services</Link>
                    {isAdmin && (
                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" onClick={() => setIsEditing(true)}>
                            <Pencil size={14} aria-hidden /> Edit service
                        </button>
                    )}
                </div>

                <div className="sv-detail">
                    <div className="sv-main">
                        <img src={serviceImage(service.image)} onError={onImageError} alt="" />
                        <h1 style={{ marginTop: "1.5rem" }}>{service.course_name}</h1>
                        <p>{service.description}</p>
                        <h2>Visit times</h2>
                        {bookingMode === "off" ? (
                            <p>After payment, raise a ticket with your booking number, address and the time that suits you.</p>
                        ) : (
                            <>
                                <p>After payment, choose any day from Monday to Saturday, starting tomorrow, and one of these arrival times.</p>
                                <ul className="sv-slots">{SLOTS.map((s) => <li key={s.value}>{s.label}</li>)}</ul>
                            </>
                        )}
                    </div>
                    <aside className="pb-panel sv-side">
                        <div>
                            <div className="sv-price" style={{ fontSize: "2rem" }}>{rupees(service.price)}</div>
                            <small className="pb-muted">Including 18% GST</small>
                        </div>
                        {facts.length > 0 && (
                            <dl className="pb-facts">
                                {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
                            </dl>
                        )}
                        {!loggedIn ? (
                            <Link className="pb-btn pb-btn-main" to="/sign-in">Log in to book</Link>
                        ) : (
                            <>
                                {added && <Link className="pb-btn pb-btn-main" to="/checkout">Go to checkout</Link>}
                                <button
                                    type="button"
                                    className={`pb-btn ${added ? "pb-btn-danger" : "pb-btn-main"}`}
                                    disabled={isPending}
                                    onClick={() => toggle(service)}
                                >
                                    {added ? "Remove from cart" : "Book this service"}
                                </button>
                            </>
                        )}
                    </aside>
                </div>

                <HowBookingWorks />
                <GoodToKnow />
                <section className="pb-block">
                    <div className="pb-top">
                        <h2>Other services</h2>
                        <Link className="pb-link" to={listPath}>See all</Link>
                    </div>
                    <ServiceGrid
                        limit={3}
                        exclude={service.id}
                        detailPath={loggedIn ? "/book-service/$id" : "/services/$id"}
                        action={(s) => loggedIn
                            ? <BookButton service={s} />
                            : <Link className="pb-btn pb-btn-main pb-btn-sm" to="/sign-in">Log in to book</Link>}
                    />
                </section>
                {loggedIn && <CartBar />}
            </div>
            <EditCourseModal course={service} open={isEditing} onOpenChange={setIsEditing} />
        </div>
    )
}
