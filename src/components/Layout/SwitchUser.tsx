import { useState } from "react"
import { ArrowLeft, Eye } from "lucide-react"
import { toast } from "sonner"
import { isSwitched, switchBack, switchToUser } from "@/lib/session"
import "@/components/public/public.css"

export function SwitchUserButton({ userId, name }: { userId: string; name: string }) {
    const [busy, setBusy] = useState(false)
    const onClick = async () => {
        setBusy(true)
        try {
            await switchToUser(userId)
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Could not switch user. Please try again.")
            setBusy(false)
        }
    }
    return (
        <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={busy} onClick={onClick} aria-label={`View site as ${name}`}>
            <Eye size={15} aria-hidden /> {busy ? "Opening..." : "View as user"}
        </button>
    )
}

export function SwitchedBar({ name, role }: { name: string; role: string }) {
    if (!isSwitched()) return null
    return (
        <div className="pb" style={{ minHeight: 0 }}>
            <div className="switched-bar" role="status">
                <span>Viewing as <strong>{name}</strong> ({role === "employee" ? "employee" : "customer"}). View only.</span>
                <button type="button" className="pb-btn pb-btn-main pb-btn-sm" onClick={switchBack}>
                    <ArrowLeft size={15} aria-hidden /> Back to admin
                </button>
            </div>
        </div>
    )
}
