import { useReadWithBooking } from "@/hooks/notifications"
import type { ReactNode } from "react"
import { Link, useParams } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"
import { bookingMode, useBooking, useBookingRole } from "@/hooks/booking"
import { useTheme } from "@/theme/ThemeProvider"
import { themeColors } from "@/theme/brandTheme"
import type { Booking } from "@/Apis/Booking/types"
import { hours, onImageError, rupees, serviceImage } from "../Courses/serviceUtils"
import { PrintableOrder } from "../Order/PrintableOrder"
import { orderDate, paymentLabel } from "../Order/orderStatus"
import { slotLabel, dayLabel, serviceNames, STATUS_LABEL, statusTone, STEPS, timeLabel } from "./bookingFlow"
import { PreviewBar } from "./PreviewBar"
import { AdminPanel, CustomerPanel, EmployeePanel } from "./RolePanels"
import { WorkPhotos } from "./WorkPhotos"
import "@/components/public/public.css"
import "./booking.css"

const Shell = ({ children }: { children: ReactNode }) => (
    <div className="pb"><div className="pb-wrap pb-app"><PreviewBar />{children}</div></div>
)

function Progress({ booking }: { booking: Booking }) {
    const current = STEPS.findIndex((s) => s.status === booking.status)
    const at = (status: string) => [...booking.events].reverse().find((e) => e.status === status)?.at
    return (
        <section className="pb-panel">
            <h2>Progress</h2>
            {booking.status === "cancelled" ? (
                <p className="pb-muted">Cancelled{at("cancelled") ? ` on ${timeLabel(at("cancelled")!)}` : ""}.</p>
            ) : (
                <ol className="bk-steps">
                    {STEPS.map((s, i) => (
                        <li key={s.status} className={i <= current ? "done" : ""} aria-current={i === current ? "step" : undefined}>
                            <strong>{s.label}</strong>
                            {i <= current && at(s.status) && <span>{timeLabel(at(s.status)!)}</span>}
                        </li>
                    ))}
                </ol>
            )}
        </section>
    )
}

export function BookingDetails() {
    const { orderId = "" } = useParams({ strict: false }) as { orderId?: string }
    const role = useBookingRole()
    const isDark = useTheme().theme === "dark"
    const { data: booking, isLoading, isError, refetch } = useBooking(Number(orderId))
    useReadWithBooking(orderId)
    const on = bookingMode !== "off"
    const closed = booking?.status === "closed"
    const back = { user: "/orders", employee: "/jobs", admin: "/all-orders" }[role]

    if (isLoading) return <Shell><div className="sv-skel" aria-label="Loading booking" /></Shell>

    if (!booking) {
        return (
            <Shell>
                <div className="pb-empty">
                    <h1>{isError ? "Booking did not load" : "Booking not found"}</h1>
                    <p>{isError ? "Check your internet connection and try again." : "Check the booking number, or open it from your list."}</p>
                    {isError
                        ? <button className="pb-btn pb-btn-main" onClick={() => refetch()}>Try again</button>
                        : <Link className="pb-btn pb-btn-main" to={back}>All bookings</Link>}
                </div>
            </Shell>
        )
    }

    const { visit, employee, customer } = booking
    const contactPhone = visit?.phone ?? customer.phone

    return (
        <Shell>
            <Link className="pb-link" to={back}><ArrowLeft size={16} aria-hidden /> {role === "employee" ? "My jobs" : "All bookings"}</Link>
            <div className="pb-top" style={{ marginTop: "0.75rem" }}>
                <div>
                    <h1>{serviceNames(booking)}</h1>
                    <p>
                        Booking #{booking.orderId}, {orderDate(booking.created_at)}
                        {booking.sample && <span className="bk-sample">Sample</span>}
                    </p>
                </div>
                {on && booking.paymentStatus !== "pending" && (
                    <span className={`pb-status ${statusTone(booking.status)}`} style={{ textTransform: "none" }}>{STATUS_LABEL[booking.status]}</span>
                )}
            </div>

            <div className="bk-grid">
                <div>
                    {/* Photos matter most once the crew is out, so they come first. */}
                    {on && (["on_the_way", "in_progress", "completed"].includes(booking.status) || booking.photos.length > 0) && (
                        <WorkPhotos booking={booking} canEdit={role === "employee"} />
                    )}

                    {on && !closed && booking.paymentStatus === "completed" && <Progress booking={booking} />}

                    {visit && (
                        <section className="pb-panel">
                            <h2>Visit details</h2>
                            <dl className="pb-facts">
                                <div><dt>Date</dt><dd>{dayLabel(visit.date)}</dd></div>
                                <div><dt>Arrival time</dt><dd>{slotLabel(visit.slot)}</dd></div>
                                <div><dt>Address</dt><dd>{visit.address}</dd></div>
                                {visit.notes && <div><dt>Notes</dt><dd>{visit.notes}</dd></div>}
                                {role !== "user" && <div><dt>Customer</dt><dd>{customer.name}</dd></div>}
                                {contactPhone && <div><dt>Phone at site</dt><dd><a href={`tel:${contactPhone}`}>{contactPhone}</a></dd></div>}
                                {role !== "employee" && employee && (
                                    <div>
                                        <dt>Employee</dt>
                                        <dd>
                                            {employee.name}
                                            {employee.phone && <><br /><a href={`tel:${employee.phone}`}>{employee.phone}</a></>}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </section>
                    )}

                    <section className="pb-panel">
                        <h2>Services</h2>
                        {booking.services.map((s) => (
                            <div key={s.id} className="pb-line">
                                <img src={serviceImage(s.image)} onError={onImageError} alt="" />
                                <div>
                                    <h3>{s.course_name}</h3>
                                    {s.rate_label && <div><strong>Rate:</strong> {s.rate_label}</div>}
                                    <span className="pb-muted">
                                        {[hours(s.duration), Number(s.lesson) > 0 && `${s.lesson} staff`].filter(Boolean).join(", ")}
                                    </span>
                                </div>
                                {role !== "employee" && <strong className="pb-line-end">{rupees(s.price)}</strong>}
                                {s.description && <p className="pb-line-more pb-muted">{s.description}</p>}
                            </div>
                        ))}
                    </section>
                </div>

                <div className="bk-side">
                    {closed ? (
                        <section className="pb-panel bk-stack">
                            <h2 style={{ marginBottom: 0 }}>Old order</h2>
                            <p className="pb-muted">This order was placed before our cleaning service started, so it has no visit. Payment and invoice are still available.</p>
                            {role === "user" && <Link className="pb-btn pb-btn-main" to="/book-service">Book a service</Link>}
                        </section>
                    ) : !on ? (
                        <section className="pb-panel bk-stack">
                            <h2 style={{ marginBottom: 0 }}>Set your visit time</h2>
                            <p className="pb-muted">Raise a ticket with booking #{booking.orderId}, your address and the time that suits you.</p>
                            <Link className="pb-btn pb-btn-main" to="/mycontact">Raise a ticket</Link>
                        </section>
                    ) : role === "admin" ? <AdminPanel booking={booking} />
                        : role === "employee" ? <EmployeePanel booking={booking} />
                            : <CustomerPanel booking={booking} />}

                    {role !== "employee" && (
                        <section className="pb-panel">
                            <h2>Payment</h2>
                            <dl className="pb-facts">
                                <div><dt>Status</dt><dd>{paymentLabel(booking.paymentStatus)}</dd></div>
                                {booking.invoice_no && <div><dt>Invoice No</dt><dd>{booking.invoice_no}</dd></div>}
                                {booking.payment?.payment_method && <div><dt>Paid by</dt><dd>{booking.payment.payment_method.toUpperCase()}</dd></div>}
                                {booking.payment?.payment_id && <div><dt>Payment ID</dt><dd>{booking.payment.payment_id}</dd></div>}
                                <div className="total"><dt>Total, incl. GST</dt><dd>{rupees(booking.totalAmount)}</dd></div>
                            </dl>
                            {booking.paymentStatus === "completed" && !booking.sample && (
                                <div style={{ marginTop: "1rem" }}>
                                    <PrintableOrder order={booking.order} orderId={booking.orderId} isDark={isDark} c={themeColors} />
                                </div>
                            )}
                        </section>
                    )}
                </div>
            </div>
        </Shell>
    )
}
