import { api } from "@/lib/api"
import type { BookingApi } from "./types"

/** Calls the booking endpoints in MLM_SERVER (src/Router/Booking). Used when VITE_BOOKING_API=live. */
export const liveBookingApi: BookingApi = {
    list: async (scope) => (await api.get("/bookings", { params: { scope } })).data.bookings,
    get: async (orderId) => {
        const res = await api.get(`/bookings/${orderId}`, { validateStatus: (s) => s === 200 || s === 404 })
        return res.status === 404 ? null : res.data.booking
    },
    schedule: async (orderId, visit) => (await api.put(`/bookings/${orderId}/visit`, visit)).data,
    cancel: async (orderId) => (await api.put(`/bookings/${orderId}/cancel`)).data,
    confirm: async (orderId, data) => (await api.put(`/bookings/${orderId}/confirm`, data)).data,
    setStatus: async (orderId, status) => (await api.patch(`/bookings/${orderId}/status`, { status })).data,
    addPhoto: async (orderId, kind, file) => {
        const fd = new FormData()
        fd.append("kind", kind)
        fd.append("photo", file)
        return (await api.post(`/bookings/${orderId}/photos`, fd)).data
    },
    removePhoto: async (orderId, photoId) => (await api.delete(`/bookings/${orderId}/photos/${photoId}`)).data,
    employees: async () => (await api.get("/employees")).data.employees,
    setEmployee: async (user, isEmployee) =>
        (await api.patch(`/employees/${user.userId}`, { role: isEmployee ? "employee" : "user" })).data,
}
