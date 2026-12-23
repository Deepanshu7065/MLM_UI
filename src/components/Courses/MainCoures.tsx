import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { ServiceGrid } from "./ServiceGrid"
import { useCartToggle } from "./serviceUtils"
import "@/components/public/public.css"

function MainCourses() {
    const { cart, isInCart, toggle, isPending } = useCartToggle()

    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <div className="pb-top">
                    <div>
                        <h1>Book a service</h1>
                        <p>Add one or more services, then check out.</p>
                    </div>
                    {cart.length > 0 && (
                        <Link className="pb-btn pb-btn-main" to="/cart">
                            View cart ({cart.length}) <ArrowRight size={18} aria-hidden />
                        </Link>
                    )}
                </div>
                <ServiceGrid
                    detailPath="/book-service/$id"
                    action={(s) => {
                        const added = isInCart(s.id)
                        return (
                            <button
                                type="button"
                                className={`pb-btn pb-btn-sm ${added ? "pb-btn-danger" : "pb-btn-main"}`}
                                disabled={isPending}
                                onClick={() => toggle(s)}
                            >
                                {added ? "Remove" : "Book"}
                            </button>
                        )
                    }}
                />
            </div>
        </div>
    )
}

export default MainCourses
