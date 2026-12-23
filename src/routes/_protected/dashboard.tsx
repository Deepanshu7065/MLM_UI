import { createFileRoute } from "@tanstack/react-router";
import { UserDashboard } from "@/components/UserDashboar";
import { JobsPage } from "@/components/Booking/JobsPage";
import { bookingMode, useBookingRole } from "@/hooks/booking";

export const Route = createFileRoute('/_protected/dashboard')({
  component: Dashboard,
})

function Dashboard() {
  const role = useBookingRole()
  return bookingMode !== "off" && role === "employee" ? <JobsPage /> : <UserDashboard />
}
