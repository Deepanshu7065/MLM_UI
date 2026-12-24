import { serviceTitle } from "../Courses/serviceUtils"
import type { Booking, BookingStatus } from "@/Apis/Booking/types"

export const STEPS: { status: BookingStatus; label: string }[] = [
    { status: "needs_schedule", label: "Booked and paid" },
    { status: "requested", label: "Visit time requested" },
    { status: "confirmed", label: "Visit confirmed" },
    { status: "on_the_way", label: "Employee on the way" },
    { status: "in_progress", label: "Work started" },
    { status: "completed", label: "Work completed" },
]

export const STATUS_LABEL: Record<BookingStatus, string> = {
    needs_schedule: "Choose a time",
    requested: "Time requested",
    confirmed: "Confirmed",
    on_the_way: "On the way",
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
    closed: "Old order",
}

export const statusTone = (s: BookingStatus) =>
    s === "completed" ? "good" : s === "cancelled" ? "bad" : "wait"

// Mon to Sat, 9 AM to 6 PM
export const SLOTS = [
    { value: "09:00-11:00", label: "9 AM to 11 AM" },
    { value: "11:00-13:00", label: "11 AM to 1 PM" },
    { value: "14:00-16:00", label: "2 PM to 4 PM" },
    { value: "16:00-18:00", label: "4 PM to 6 PM" },
]
export const slotLabel = (slot: string) => SLOTS.find((s) => s.value === slot)?.label ?? slot

export const isoDay = (offset = 0) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return d.toLocaleDateString("en-CA")
}

const localDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`)
export const isSunday = (iso: string) => localDate(iso).getDay() === 0

export const dayLabel = (iso: string) =>
    localDate(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })

export const timeLabel = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

export const visitLabel = (b: Booking) =>
    b.status === "closed" ? "No visit for this order" : b.visit ? `${dayLabel(b.visit.date)}, ${slotLabel(b.visit.slot)}` : "Not scheduled"

export const canReschedule = (b: Booking) =>
    b.paymentStatus === "completed" && ["needs_schedule", "requested", "confirmed"].includes(b.status)

export const serviceNames = (b: Booking) => b.services.map(serviceTitle).join(", ") || "Service"
