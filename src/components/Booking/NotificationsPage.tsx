import { Fragment, useState } from "react"
import { Link } from "@tanstack/react-router"
import { bookingMode } from "@/hooks/booking"
import { useMarkRead, useNotificationHistory, useNotifications, useSendAgain, type BookingNotification, type HistoryFilter } from "@/hooks/notifications"
import { PushToggle } from "./PushToggle"
import { timeLabel } from "./bookingFlow"
import "@/components/public/public.css"
import "./booking.css"

const TONE = { booked: "wait", completed: "good", cancelled: "bad", test: "wait" }
const DELIVERY: Record<BookingNotification["status"], string> = {
    pending: "Waiting to be sent",
    sending: "Sending",
    sent: "Sent",
    failed: "Not sent",
    off: "Not sent, was not set up",
}

const FILTERS: { show: HistoryFilter; label: string; none: string }[] = [
    { show: "all", label: "All", none: "No notifications yet" },
    { show: "new", label: "Unread", none: "Nothing unread" },
    { show: "booked", label: "New bookings", none: "No new bookings yet" },
    { show: "cancelled", label: "Cancelled", none: "No cancelled bookings yet" },
    { show: "completed", label: "Completed", none: "No completed bookings yet" },
]

const dayLabel = (iso: string) => {
    const day = new Date(iso)
    const daysAgo = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000)
    if (daysAgo === 0) return "Today"
    if (daysAgo === 1) return "Yesterday"
    return day.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
}

const NAME = { telegram: "Telegram", whatsapp: "WhatsApp", push: "Browser alerts" }
const sentTo = (to: string) => (to.startsWith("tg:") ? "Telegram" : to.startsWith("push:") ? "Browser alert" : `WhatsApp +${to}`)

export function NotificationsPage() {
    const { data } = useNotifications()
    const [show, setShow] = useState<HistoryFilter>("all")
    const history = useNotificationHistory(show)
    const { isLoading, isError, refetch } = history
    const markRead = useMarkRead()
    const sendAgain = useSendAgain()
    const list = history.data?.pages.flatMap((p) => p.notifications) ?? []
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

                {bookingMode !== "off" && (
                    <div className="bk-filters" role="group" aria-label="Filter notifications">
                        {FILTERS.map((f) => (
                            <button key={f.show} type="button" aria-pressed={f.show === show} onClick={() => setShow(f.show)}>
                                {f.label}{f.show === "new" && Boolean(data?.unread) && ` (${data!.unread})`}
                            </button>
                        ))}
                    </div>
                )}

                {bookingMode === "off" || (isError && !history.data) ? (
                    <div className="pb-empty">
                        <h2>Notifications did not load</h2>
                        <p>Check your internet connection, and that the latest server version is deployed.</p>
                        <button type="button" className="pb-btn pb-btn-main" onClick={() => refetch()}>Try again</button>
                    </div>
                ) : isLoading ? (
                    <div className="sv-skel" aria-label="Loading notifications" />
                ) : list.length === 0 ? (
                    <div className="pb-empty"><h2>{FILTERS.find((f) => f.show === show)!.none}</h2><p>Each new, completed or cancelled booking is saved here, and test alerts too.</p></div>
                ) : (
                    <div className="pb-card-list">
                        {list.map((n, i) => (
                            <Fragment key={n.id}>
                            {dayLabel(n.created_at) !== (i > 0 && dayLabel(list[i - 1].created_at)) && <h2 className="nt-day">{dayLabel(n.created_at)}</h2>}
                            <article className={`pb-panel nt-row ${n.read_at ? "" : "new"}`}>
                                <div className="bk-card-top">
                                    <div>
                                        <h3>{n.event === "test" ? "Test alert" : <Link to="/booking/$orderId" params={{ orderId: String(n.orderId) }}>{n.details.title} {n.details.booking}</Link>}</h3>
                                        <span className="pb-muted">{timeLabel(n.created_at)}{!n.read_at && ", new"}</span>
                                    </div>
                                    <span className={`pb-status ${TONE[n.event]}`}>{n.event}</span>
                                </div>
                                {n.event !== "test" && <dl className="bk-card-facts">
                                    <div><dt>Service</dt><dd>{n.details.services || "-"}</dd></div>
                                    <div><dt>Customer</dt><dd>{n.details.customer || "-"}</dd></div>
                                    {n.details.invoice_no && <div><dt>Invoice No</dt><dd>{n.details.invoice_no}</dd></div>}
                                    <div><dt>Visit</dt><dd>{n.details.visit}</dd></div>
                                    <div><dt>Amount</dt><dd>{n.details.amount.replace("Rs ", "₹")}</dd></div>
                                </dl>}
                                <div className="nt-foot">
                                    <div className="pb-muted">
                                        {n.messages?.map((m) => (
                                            <div key={m.id}>{sentTo(m.phone)}: {DELIVERY[m.status]}{m.status !== "sent" && m.error && ` (${m.error})`}</div>
                                        ))}
                                    </div>
                                    {n.event !== "test" && <span className="nt-open" aria-hidden>View booking</span>}
                                    {canSend && n.event !== "test" && ["failed", "off"].includes(n.status) && (
                                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={sendAgain.isPending} onClick={() => sendAgain.mutate(n.id)}>
                                            Send again
                                        </button>
                                    )}
                                </div>
                            </article>
                            </Fragment>
                        ))}
                        {history.hasNextPage && (
                            <button type="button" className="pb-btn pb-btn-line" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>
                                {history.isFetchingNextPage ? "Loading..." : "Show older"}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
