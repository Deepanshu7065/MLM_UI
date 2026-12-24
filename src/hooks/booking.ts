import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Store, useStore } from "@tanstack/react-store"
import { toast } from "sonner"
import { userStore } from "@/store/user.store"
import { liveBookingApi } from "@/Apis/Booking/liveBookingApi"
import { previewBookingApi } from "@/Apis/Booking/previewBookingApi"
import type { BookingApi, BookingRole, BookingScope } from "@/Apis/Booking/types"

/**
 * live:    normal production build. Bookings and notifications come from MLM_SERVER.
 * preview: `npm run dev`. Sample bookings, saved in this browser only.
 * off:     no scheduling.
 * VITE_BOOKING_API=live, preview or off chooses one for any build.
 */
const flag = import.meta.env.VITE_BOOKING_API
export const bookingMode: "live" | "preview" | "off" =
    flag === "live" || flag === "preview" || flag === "off" ? flag : import.meta.env.DEV ? "preview" : "live"

const bookingApi: BookingApi = bookingMode === "live" ? liveBookingApi : previewBookingApi

// Customer, employee and admin see each other's changes without a refresh.
const refetchInterval = bookingMode === "live" ? 30_000 : false

const ROLE_KEY = "dm_preview_role"
export const previewRole = new Store<BookingRole | null>(
    bookingMode === "preview" ? (sessionStorage.getItem(ROLE_KEY) as BookingRole | null) : null,
)
export const setPreviewRole = (role: BookingRole) => {
    sessionStorage.setItem(ROLE_KEY, role) // survives a page refresh
    previewRole.setState(() => role)
}

export const useBookingRole = (): BookingRole => {
    const role = useStore(userStore, (s) => s.user?.role)
    const chosen = useStore(previewRole)
    // The role comes from the login. Only a real admin can try the other views, in preview.
    if (bookingMode === "preview" && role === "admin" && chosen) return chosen
    return role === "admin" || role === "employee" ? role : "user"
}

export const useBookings = (scope: BookingScope) =>
    useQuery({
        queryKey: ["bookings", scope],
        queryFn: () => bookingApi.list(scope),
        enabled: bookingMode !== "off",
        refetchInterval,
    })

export const useBooking = (orderId: number) => {
    const role = useBookingRole()
    return useQuery({
        queryKey: ["bookings", "one", orderId, role],
        queryFn: () => bookingApi.get(orderId, role),
        refetchInterval,
    })
}

export const useEmployees = (enabled = true) =>
    useQuery({ queryKey: ["employees"], queryFn: () => bookingApi.employees(), enabled })

/** useBookingAction("schedule") -> mutate([orderId, visit]) */
export const useBookingAction = <K extends Exclude<keyof BookingApi, "list" | "get" | "employees">>(
    action: K,
    success?: string,
) => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (args: Parameters<BookingApi[K]>) =>
            (bookingApi[action] as (...a: unknown[]) => Promise<unknown>)(...args),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] })
            queryClient.invalidateQueries({ queryKey: ["employees"] })
            if (success) toast.success(success)
        },
        onError: (err: any) =>
            toast.error(err?.response?.data?.message || err?.message || "That did not save. Please try again."),
    })
}
