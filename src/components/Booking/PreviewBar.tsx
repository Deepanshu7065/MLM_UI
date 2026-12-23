import { bookingMode, setPreviewRole, useBookingRole } from "@/hooks/booking"
import type { BookingRole } from "@/Apis/Booking/types"
import { useStore } from "@tanstack/react-store"
import { userStore } from "@/store/user.store"
import "./booking.css"

export function PreviewBar() {
    const role = useBookingRole()
    const isAdmin = useStore(userStore, (s) => s.user?.role === "admin")
    if (bookingMode !== "preview") return null
    return (
        <div className="bk-preview">
            <span><strong>Preview.</strong> Visit times, status and photos are saved in this browser only.</span>
            {isAdmin && <label>
                View as
                <select value={role} onChange={(e) => setPreviewRole(e.target.value as BookingRole)}>
                    <option value="user">Customer</option>
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                </select>
            </label>}
        </div>
    )
}
