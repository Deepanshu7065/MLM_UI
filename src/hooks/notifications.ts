import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useStore } from "@tanstack/react-store"
import { toast } from "sonner"
import { api } from "@/lib/api"
import { userStore } from "@/store/user.store"
import { bookingMode } from "./booking"

export type BookingNotification = {
    id: number
    event: "booked" | "completed" | "cancelled"
    orderId: number
    details: { title: string; booking: string; customer: string; services: string; amount: string; visit: string }
    status: "pending" | "sending" | "sent" | "failed" | "off"
    error: string | null
    read_at: string | null
    created_at: string
}

type Response = { notifications: BookingNotification[]; unread: number; phone: string; whatsappReady: boolean }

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

export const useMarkRead = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: () => api.post("/notifications/read"),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
}

export const useSendAgain = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: number) => api.post(`/notifications/${id}/send`),
        onSuccess: () => toast.success("Sent on WhatsApp"),
        onError: (err: any) => toast.error(err?.response?.data?.message || "Could not send. Please try again."),
        onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
}
