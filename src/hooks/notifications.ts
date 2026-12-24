import { useEffect } from "react"
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useStore } from "@tanstack/react-store"
import { toast } from "sonner"
import { api } from "@/lib/api"
import { userStore } from "@/store/user.store"
import { bookingMode } from "./booking"

type SendStatus = "pending" | "sending" | "sent" | "failed" | "off"

export type BookingNotification = {
    id: number
    event: "booked" | "completed" | "cancelled" | "test" // a test alert has no booking
    orderId: number
    details: { title: string; booking: string; customer: string; services: string; amount: string; visit: string; invoice_no?: string | null }
    status: SendStatus // "sent" only when every number got it
    messages?: { id: number; phone: string; status: SendStatus; error: string | null }[]
    read_at: string | null
    created_at: string
}

type Response = { notifications: BookingNotification[]; more?: boolean; unread: number; phones?: string[]; whatsappReady: boolean; channels?: { name: "telegram" | "whatsapp" | "push"; ready: boolean }[] }

const KEY = ["notifications"]

export const useNotifications = () => {
    const isAdmin = useStore(userStore, (s) => s.user?.role === "admin")
    return useQuery({
        queryKey: KEY,
        queryFn: async () => (await api.get("/notifications")).data as Response,
        enabled: isAdmin && bookingMode !== "off",
        refetchInterval: (query) => (query.state.status === "error" ? false : 30_000),
        retry: false,
    })
}

export type HistoryFilter = "all" | "new" | BookingNotification["event"]

/** Every notification so far, newest first, a page at a time. */
export const useNotificationHistory = (show: HistoryFilter) =>
    useInfiniteQuery({
        queryKey: [...KEY, "history", show],
        queryFn: async ({ pageParam }) =>
            (await api.get("/notifications", { params: { show, before: pageParam } })).data as Response,
        initialPageParam: undefined as number | undefined,
        getNextPageParam: (last) => (last.more ? last.notifications.at(-1)?.id : undefined),
        enabled: bookingMode !== "off",
        refetchInterval: (query) => (query.state.status === "error" ? false : 30_000),
    })

/** Opening a booking, from the list or from an alert, marks its notifications as read. */
export const useReadWithBooking = (orderId: string) => {
    const queryClient = useQueryClient()
    const unread = useNotifications().data?.unread ?? 0
    const hasUnread = unread > 0
    useEffect(() => {
        if (!hasUnread || !/^\d+$/.test(orderId)) return
        api.post("/notifications/read", { orderId })
            .then(() => queryClient.invalidateQueries({ queryKey: KEY }))
            .catch(() => {}) // it only stays marked as new
    }, [hasUnread, orderId, queryClient])
}

/** Marks one booking's notifications as read, or all of them. */
export const useMarkRead = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (orderId?: number) => api.post("/notifications/read", { orderId }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
}

export const useSendAgain = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: number) => api.post(`/notifications/${id}/send`),
        onSuccess: () => toast.success("Message sent"),
        onError: (err: any) => toast.error(err?.response?.data?.message || "Could not send. Please try again."),
        onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
}
