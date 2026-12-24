import { Fragment, useState, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight, ChevronDown } from "lucide-react"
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

/** Why it came, and who caused it. */
const reason = (n: BookingNotification): { why: string; from: string } => {
    const customer = n.details.customer || "Customer"
    switch (n.event) {
        case "booked": return { why: "A customer booked a service and the payment went through.", from: customer }
        case "completed": return { why: "The employee finished the work and marked the booking as completed.", from: "Employee" }
        case "cancelled": return n.details.title.endsWith("by admin")
            ? { why: "The booking was cancelled from the admin panel.", from: "Admin" }
            : { why: "The customer cancelled the booking on the website.", from: customer }
        default: return { why: "\"Send a test alert\" was pressed to check that alerts work. It is not a real booking.", from: "Admin, Notifications page" }
    }
}

/** One line in the history. A click shows why it came, who it came from and where it was sent. */
function NotificationRow({ n, isOpen, onToggle, children }: { n: BookingNotification; isOpen: boolean; onToggle: () => void; children: ReactNode }) {
    const isTest = n.event === "test"
    const { why, from } = reason(n)
    const facts: [string, ReactNode][] = [
        ["Why it came", why],
        ["From", from],
        ["Time", new Date(n.created_at).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })],
        ...(isTest ? [] : [
            ["Booking", <Link className="pb-link" to="/booking/$orderId" params={{ orderId: String(n.orderId) }}>{n.details.booking}</Link>],
            ["Service", n.details.services],
            ["Customer", from !== n.details.customer && n.details.customer],
            ["Visit", n.details.visit],
            ["Amount", n.details.amount.replace("Rs ", "₹")],
            ["Invoice No", n.details.invoice_no],
        ] as [string, ReactNode][]),
        ["Sent to", n.messages?.length ? n.messages.map((m) => (
            <span key={m.id} className="nt-sent">{sentTo(m.phone)}: {DELIVERY[m.status]}{m.status !== "sent" && m.error && ` (${m.error})`}</span>
        )) : "Shown on this page only"],
    ]
    return (
        <article className={`pb-panel nt-row ${n.read_at || isOpen ? "" : "new"}`}>
            <div className="bk-card-top">
                <div>
                    <h3>
                        <button type="button" aria-expanded={isOpen} onClick={onToggle}>{isTest ? "Test alert" : `${n.details.title} ${n.details.booking}`}</button>
                    </h3>
                    <span className="pb-muted">
                        {timeLabel(n.created_at)}{!n.read_at && !isOpen && ", new"}
                        {!isTest && !isOpen && <span className="nt-sum">{[n.details.services, n.details.customer].filter(Boolean).join(", ")}</span>}
                    </span>
                </div>
                <div className="nt-end">
                    <span className={`pb-status ${TONE[n.event]}`}>{n.event}</span>
                    <ChevronDown size={20} aria-hidden />
                </div>
            </div>
            {!isOpen && !isTest && (
                <Link className="pb-link nt-direct" to="/booking/$orderId" params={{ orderId: String(n.orderId) }}>Open booking <ArrowRight size={16} aria-hidden /></Link>
            )}
            {isOpen && (
                <div className="nt-more">
                    <dl>{facts.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                    {!isTest && (
                        <div className="nt-foot">
                            <Link className="pb-btn pb-btn-main pb-btn-sm" to="/booking/$orderId" params={{ orderId: String(n.orderId) }}>Open booking</Link>
                            {children}
                        </div>
                    )}
                </div>
            )}
        </article>
    )
}

export function NotificationsPage() {
    const { data } = useNotifications()
    const [show, setShow] = useState<HistoryFilter>("all")
    const history = useNotificationHistory(show)
    const { isLoading, isError, refetch } = history
    const markRead = useMarkRead()
    const sendAgain = useSendAgain()
    const [open, setOpen] = useState<BookingNotification | null>(null)
    const loaded = history.data?.pages.flatMap((p) => p.notifications) ?? []
    // Opening one marks it as read. It stays on screen under "Unread" until it is closed.
    const list = open && show === "new" && !loaded.some((n) => n.id === open.id)
        ? [...loaded, open].sort((a, b) => b.id - a.id)
        : loaded
    const toggle = (n: BookingNotification) => {
        setOpen(n.id === open?.id ? null : { ...n, read_at: n.read_at ?? new Date().toISOString() })
        if (!n.read_at && n.event !== "test") markRead.mutate(n.orderId)
    }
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
                        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={markRead.isPending} onClick={() => markRead.mutate(undefined)}>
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
                            <button key={f.show} type="button" aria-pressed={f.show === show} onClick={() => { setShow(f.show); setOpen(null) }}>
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
                            <NotificationRow n={n} isOpen={n.id === open?.id} onToggle={() => toggle(n)}>
                                {canSend && n.event !== "test" && ["failed", "off"].includes(n.status) && (
                                    <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={sendAgain.isPending} onClick={() => sendAgain.mutate(n.id)}>
                                        Send again
                                    </button>
                                )}
                            </NotificationRow>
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
