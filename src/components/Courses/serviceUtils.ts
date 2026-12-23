import { useStore } from "@tanstack/react-store"
import { toast } from "sonner"
import type { SyntheticEvent } from "react"
import { useBookingRole } from "@/hooks/booking"
import { useAddCart, useRemoveCart } from "@/hooks/cart.mutate"
import { courseActions, CourseStore } from "./addCourseStore"

// The API still calls a service a "course" (course_name, courseId, ...).
export const rupees = (n: unknown) => `₹${Number(n || 0).toLocaleString("en-IN")}`

export const hours = (n: unknown) => {
    const value = Number(n)
    return value > 0 ? `${value} ${value === 1 ? "hour" : "hours"}` : ""
}

const FALLBACK = "/assets/cleaning/cleaning.webp"

export const serviceImage = (src?: string) =>
    src ? src.replace("/upload/", "/upload/w_800,f_auto,q_auto/") : FALLBACK

export const onImageError = (e: SyntheticEvent<HTMLImageElement>) => {
    if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK
}

export const useIsAdmin = () => useBookingRole() === "admin"

export const useCartToggle = () => {
    const cart = useStore(CourseStore, (s) => s.cart)
    const add = useAddCart()
    const remove = useRemoveCart()

    const isInCart = (id: number) => cart.some((c) => c.course.id === id)

    const toggle = async (service: any) => {
        const data = { courseId: service.id, userId: service.userId }
        try {
            if (isInCart(service.id)) {
                await remove.mutateAsync({ data })
                courseActions.removeFromCart(service.id)
            } else {
                await add.mutateAsync({ data })
                courseActions.addToCart({
                    id: Date.now(),
                    userId: service.userId,
                    course_id: service.id,
                    course: service,
                })
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Could not update your cart. Please try again.")
        }
    }

    return { cart, isInCart, toggle, isPending: add.isPending || remove.isPending }
}
