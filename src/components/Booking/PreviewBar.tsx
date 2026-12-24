import { useStore } from "@tanstack/react-store"
import { bookingMode } from "@/hooks/booking"
import { userStore } from "@/store/user.store"
import "./booking.css"

/** Admins see this note, and choose the view, in the menu under "Switch user". */
export function PreviewBar() {
    const isAdmin = useStore(userStore, (s) => s.user?.role === "admin")
    if (bookingMode !== "preview" || isAdmin) return null
    return <p className="bk-preview">Preview: visit times, status and photos are saved in this browser only.</p>
}
