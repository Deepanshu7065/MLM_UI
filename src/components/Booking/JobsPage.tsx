import { bookingMode, useBookingRole } from "@/hooks/booking"
import { BookingList } from "./BookingList"
import { NoAccess } from "./NoAccess"

export function JobsPage() {
    const role = useBookingRole()
    if (bookingMode === "off" || role !== "employee") return <NoAccess who="employees" />
    return (
        <BookingList
            scope="assigned"
            title="My jobs"
            intro="Visits assigned to you, nearest first."
            empty={<><h2>No jobs assigned</h2><p>New visits show here when the office assigns them to you.</p></>}
        />
    )
}
