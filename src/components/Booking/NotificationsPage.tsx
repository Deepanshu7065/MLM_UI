import { Link } from "@tanstack/react-router"
import { bookingMode } from "@/hooks/booking"
import { useMarkRead, useNotifications, useSendAgain, type BookingNotification } from "@/hooks/notifications"
import { timeLabel } from "./bookingFlow"
import "@/components/public/public.css"
import "./booking.css"

const TONE = { booked: "wait", completed: "good", cancelled: "bad" }
const DELIVERY: Record<BookingNotification["status"], string> = {
    pending: "Waiting to be sent on WhatsApp",
    sending: "Sending on WhatsApp",
    sent: "Sent on WhatsApp",
    failed: "Not sent on WhatsApp",
    off: "Not sent, WhatsApp was not set up",
}

export function NotificationsPage() {
    const { data, isLoading, isError, refetch } = useNotifications()
    const markRead = useMarkRead()
    const sendAgain = useSendAgain()
    const list = data?.notifications ?? []

    return (
        <div className="pb">
            <div className="pb-wrap pb-app" style={{ maxWidth: "62rem" }}>
                <div className="pb-top">
                    <div>
                        <h1>Notifications</h1>
                        <p>New, completed and cancelled bookings.{data?.phones && ` WhatsApp messages go to ${data.phones.map((p) => `+${p}`).join(" and ")}.`}</p>
                    </div>
                    {Boolean(data?.unread) && (
                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={markRead.isPending} onClick={() => markRead.mutate()}>
                            Mark all as read ({data!.unread})
                        </button>
                    )}
                </div>

                {data && !data.whatsappReady && (
                    <p className="pb-panel" style={{ marginBottom: "1.25rem" }}>
                        <strong>WhatsApp is not connected yet.</strong> Notifications show here only, until the WhatsApp keys are added on the server.
                    </p>
                )}

                {bookingMode === "off" || isError ? (
                    <div className="pb-empty">
                        <h2>Notifications did not load</h2>
                        <p>Check your internet connection, and that the latest server version is deployed.</p>
                        <button type="button" className="pb-btn pb-btn-main" onClick={() => refetch()}>Try again</button>
                    </div>
                ) : isLoading ? (
                    <div className="sv-skel" aria-label="Loading notifications" />
                ) : list.length === 0 ? (
                    <div className="pb-empty"><h2>No notifications yet</h2><p>You will see each new, completed or cancelled booking here.</p></div>
                ) : (
                    <div className="pb-card-list">
                        {list.map((n) => (
                            <article key={n.id} className={`pb-panel nt-row ${n.read_at ? "" : "new"}`}>
                                <div className="bk-card-top">
                                    <div>
                                        <h2><Link to="/booking/$orderId" params={{ orderId: String(n.orderId) }}>{n.details.title} {n.details.booking}</Link></h2>
                                        <span className="pb-muted">{timeLabel(n.created_at)}{!n.read_at && ", new"}</span>
                                    </div>
                                    <span className={`pb-status ${TONE[n.event]}`}>{n.event}</span>
                                </div>
                                <dl className="bk-card-facts">
                                    <div><dt>Service</dt><dd>{n.details.services || "-"}</dd></div>
                                    <div><dt>Customer</dt><dd>{n.details.customer || "-"}</dd></div>
                                    <div><dt>Visit</dt><dd>{n.details.visit}</dd></div>
                                    <div><dt>Amount</dt><dd>{n.details.amount.replace("Rs ", "₹")}</dd></div>
                                </dl>
                                <div className="nt-foot">
                                    <div className="pb-muted">
                                        {n.messages?.map((m) => (
                                            <div key={m.id}>+{m.phone}: {DELIVERY[m.status]}{m.status !== "sent" && m.error && ` (${m.error})`}</div>
                                        ))}
                                    </div>
                                    {data?.whatsappReady && ["failed", "off"].includes(n.status) && (
                                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={sendAgain.isPending} onClick={() => sendAgain.mutate(n.id)}>
                                            Send on WhatsApp
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
