import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { ratesFor, rupees, useCartToggle } from "./serviceUtils"

export function BookButton({ service }: { service: any }) {
    const { isInCart, toggle, isPending } = useCartToggle()
    const added = isInCart(service.id)
    if (!added && ratesFor(service).length > 0) {
        return (
            <Link className="pb-btn pb-btn-main pb-btn-sm" to="/book-service/$id" params={{ id: String(service.id) }} aria-label={`Choose a rate for ${service.course_name}`}>
                Choose rate
            </Link>
        )
    }
    return (
        <button
            type="button"
            className={`pb-btn pb-btn-sm ${added ? "pb-btn-danger" : "pb-btn-main"}`}
            aria-label={`${added ? "Remove" : "Book"} ${service.course_name}`}
            disabled={isPending}
            onClick={() => toggle(service)}
        >
            {added ? "Remove" : "Book"}
        </button>
    )
}

/** Stays at the bottom of the screen while there is something in the cart. */
export function CartBar() {
    const { cart } = useCartToggle()
    if (cart.length === 0) return null
    const total = cart.reduce((sum, c) => sum + Number(c.course.price || 0), 0)
    return (
        <div className="sv-cartbar" role="status">
            <div>
                <strong>{cart.length} {cart.length === 1 ? "service" : "services"}, {rupees(total)}</strong>
                <small>Including 18% GST</small>
            </div>
            <Link className="pb-btn pb-btn-main pb-btn-sm" to="/cart">View cart <ArrowRight size={16} aria-hidden /></Link>
        </div>
    )
}
