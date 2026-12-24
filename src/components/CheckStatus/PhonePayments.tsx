import type { ReactNode } from "react"
import { ChevronDown, Pencil } from "lucide-react"
import { rupees } from "../Courses/serviceUtils"
import "@/components/public/public.css"
import "./phonePayments.css"

const STATUS: Record<string, { label: string; tone: string }> = {
    SUCCESS: { label: "Paid", tone: "good" },
    PENDING: { label: "Pending", tone: "wait" },
    FAILED: { label: "Failed", tone: "bad" },
    REJECTED: { label: "Rejected", tone: "bad" },
}

export type PhoneRow = {
    id: number | string
    title: string
    amount: number | string
    status: string
    date: string
    invoiceNo?: string | null
    /** Shown when the row is opened. Empty values are left out. */
    details: [label: string, value: ReactNode][]
    onEdit?: () => void
}

/** Payment and withdrawal lists on phones: one short row each, tap to see the rest. */
export function PhonePayments({ title, children, rows, empty }: { title: string; children?: ReactNode; rows: PhoneRow[]; empty: string }) {
    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <h1>{title}</h1>
                {children}
                {rows.length === 0 ? <div className="pb-empty pay-empty"><p>{empty}</p></div> : (
                    <ul className="pay-list">
                        {rows.map((r) => {
                            const status = STATUS[r.status] ?? { label: r.status.toLowerCase(), tone: "wait" }
                            const when = new Date(r.date)
                            return (
                                <li key={r.id}>
                                    <details>
                                        <summary>
                                            <div>
                                                <strong>{r.title}</strong>
                                                <span>{when.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                                {r.invoiceNo && <span>Invoice {r.invoiceNo}</span>}
                                            </div>
                                            <div className="pay-end">
                                                <strong>{rupees(r.amount)}</strong>
                                                <span className={`is-${status.tone}`}>{status.label}</span>
                                            </div>
                                            <ChevronDown size={18} aria-hidden />
                                        </summary>
                                        <dl>
                                            {r.details.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                                            <div><dt>Time</dt><dd>{when.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</dd></div>
                                        </dl>
                                        {r.onEdit && (
                                            <button type="button" className="pb-btn pb-btn-line pb-btn-sm" onClick={r.onEdit}><Pencil size={15} aria-hidden /> Change status</button>
                                        )}
                                    </details>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>
        </div>
    )
}

export function PhoneTotals({ items }: { items: { label: string; value: number }[] }) {
    return (
        <dl className="pay-totals">
            {items.map((i) => <div key={i.label}><dt>{i.label}</dt><dd>{rupees(i.value)}</dd></div>)}
        </dl>
    )
}
