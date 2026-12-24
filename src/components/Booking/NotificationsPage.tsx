import { Link } from "@tanstack/react-router"
import { bookingMode } from "@/hooks/booking"
import { useMarkRead, useNotifications, useSendAgain, type BookingNotification } from "@/hooks/notifications"
import { PushToggle } from "./PushToggle"
import { timeLabel } from "./bookingFlow"
import "@/components/public/public.css"
import "./booking.css"

const TONE = { booked: "wait", completed: "good", cancelled: "bad" }
const DELIVERY: Record<BookingNotification["status"], string> = {
    pending: "Waiting to be sent",
    sending: "Sending",
    sent: "Sent",
    failed: "Not sent",
    off: "Not sent, was not set up",
}

const NAME = { telegram: "Telegram", whatsapp: "WhatsApp", push: "Browser alerts" }
const sentTo = (to: string) => (to.startsWith("tg:") ? "Telegram" : to.startsWith("push:") ? "Browser alert" : `WhatsApp +${to}`)

export function NotificationsPage() {
    const { data, isLoading, isError, refetch } = useNotifications()
    const markRead = useMarkRead()
    const sendAgain = useSendAgain()
    const list = data?.notifications ?? []
    // A server from before Telegram sends no channels
    const channels = data ? data.channels ?? [{ name: "whatsapp" as const, ready: data.whatsappReady }] : []
    const missing = channels.filter((c) => !c.ready).map((c) => NAME[c.name])
    const canSend = channels.some((c) => c.ready)

    return (
        <div className="pb">
            <div className="pb-wrap pb-app" style={{ maxWidth: "62rem" }}>
                <div className="pb-top">
                    <div>
                        <h1>Notifications</h1>
                        <p>New, completed and cancelled bookings.{canSend && ` Messages go out by ${channels.filter((c) => c.ready).map((c) => NAME[c.name]).join(" and ")}.`}</p>
                    </div>
                    {Boolean(data?.unread) && (
                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={markRead.isPending} onClick={() => markRead.mutate()}>
                            Mark all as read ({data!.unread})
                        </button>
                    )}
                </div>

                {bookingMode !== "off" && <PushToggle />}

                {missing.length > 0 && (
                    <p className="pb-panel" style={{ marginBottom: "1.25rem" }}>
                        <strong>Not connected yet: {missing.join(", ")}.</strong> {canSend ? "Messages go out by the others only" : "Notifications show here only"}, until the keys are added on the server.
                    </p>
                )}

                {bookingMode === "off" || (isError && !data) ? (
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
                                            <div key={m.id}>{sentTo(m.phone)}: {DELIVERY[m.status]}{m.status !== "sent" && m.error && ` (${m.error})`}</div>
                                        ))}
                                    </div>
                                    {canSend && ["failed", "off"].includes(n.status) && (
                                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={sendAgain.isPending} onClick={() => sendAgain.mutate(n.id)}>
                                            Send again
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
