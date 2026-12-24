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

/** Rates the customer can choose from. Empty when the service has a single price. */
export const ratesFor = (service: any): { id: number; label: string; price: number }[] => service?.rates ?? []

/** Service name with the booked rate, for example "Full Home Cleaning (2 BHK)". */
export const serviceTitle = (s: any): string =>
    s?.rate_label ? `${s.course_name} (${s.rate_label})` : s?.course_name ?? "Service"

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

    const cartItem = (id: number) => cart.find((c) => c.course.id === id)

    const putInCart = async (service: any, rateId?: number) => {
        await add.mutateAsync({ data: { courseId: service.id, userId: service.userId, rateId } })
        const rate = ratesFor(service).find((r) => r.id === rateId)
        courseActions.putInCart({
            id: cartItem(service.id)?.id ?? Date.now(),
            userId: service.userId,
            course_id: service.id,
            rate_id: rate?.id ?? null,
            course: { ...service, price: rate?.price ?? service.price, rate_label: rate?.label ?? null },
        })
    }

    const showError = (err: any) =>
        toast.error(err?.response?.data?.message || "Could not update your cart. Please try again.")

    /** Changes the rate of a service that is already in the cart. */
    const changeRate = (service: any, rateId: number) => putInCart(service, rateId).catch(showError)

    const toggle = async (service: any, rateId?: number) => {
        const data = { courseId: service.id, userId: service.userId }
        try {
            if (isInCart(service.id)) {
                await remove.mutateAsync({ data })
                courseActions.removeFromCart(service.id)
            } else {
                await putInCart(service, rateId)
            }
        } catch (err: any) {
            showError(err)
        }
    }

    return { cart, isInCart, cartItem, toggle, changeRate, isPending: add.isPending || remove.isPending }
}
