import { useEffect } from "react"
import { Link } from "@tanstack/react-router"
import { Trash2 } from "lucide-react"
import { useGetCart } from "@/hooks/cart.mutate"
import { calculateGSTDetails } from "@/lib/gstUtils"
import { courseActions } from "./addCourseStore"
import { hours, onImageError, ratesFor, rupees, serviceImage, useCartToggle } from "./serviceUtils"
import "@/components/public/public.css"
import "@/components/CheckStatus/phonePayments.css"

const CartView = () => {
    const { cart, toggle, changeRate, isPending } = useCartToggle()
    const rawUser = localStorage.getItem("auth")
    const user = rawUser ? JSON.parse(rawUser) : null
    const { data: cartData, isLoading } = useGetCart({ userId: user?.userId })

    useEffect(() => {
        if (cartData) courseActions.setCart(cartData)
    }, [cartData])

    const total = cart.reduce((sum, item) => sum + Number(item.course?.price || 0), 0)
    const needsRate = cart.some((item) => item.needsRate)
    const gst = calculateGSTDetails(total, false)

    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <div className="pb-top"><h1>Your cart</h1></div>

                {isLoading ? (
                    <div className="sv-skel" aria-label="Loading cart" />
                ) : cart.length === 0 ? (
                    <div className="pb-empty">
                        <h2>Your cart is empty</h2>
                        <p>Pick a cleaning or housekeeping service to get started.</p>
                        <Link className="pb-btn pb-btn-main" to="/book-service">Book a service</Link>
                    </div>
                ) : (
                    <div className="sv-detail">
                        <div>
                            {cart.map((item) => (
                                <div key={item.id} className="pb-line">
                                    <img src={serviceImage(item.course?.image)} onError={onImageError} alt="" />
                                    <div>
                                        <h3>{item.course?.course_name}</h3>
                                        <span className="pb-muted">{hours(item.course?.duration)}</span>
                                        {ratesFor(item.course).length > 0 && (
                                            <label className="rt-cart">
                                                Rate
                                                <select
                                                    value={item.rate_id ?? ""} disabled={isPending}
                                                    onChange={(e) => changeRate({ ...item.course, userId: item.userId }, Number(e.target.value))}
                                                >
                                                    {!item.rate_id && <option value="" disabled>Choose a rate</option>}
                                                    {ratesFor(item.course).map((r) => <option key={r.id} value={r.id}>{r.label}, {rupees(r.price)}</option>)}
                                                </select>
                                            </label>
                                        )}
                                    </div>
                                    <div className="pb-line-end">
                                        <strong>{item.needsRate ? "Rate not chosen" : rupees(item.course?.price)}</strong>
                                        <div>
                                            <button
                                                type="button"
                                                className="pb-btn pb-btn-danger pb-btn-sm"
                                                style={{ marginTop: "0.4rem" }}
                                                disabled={isPending}
                                                onClick={() => toggle({ ...item.course, userId: item.userId })}
                                            >
                                                <Trash2 size={15} aria-hidden /> Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <aside className="pb-panel sv-side">
                            <h2>Summary</h2>
                            <dl className="pb-facts">
                                <div><dt>Subtotal (excl. GST)</dt><dd>{rupees(gst.subtotal)}</dd></div>
                                <div><dt>CGST (9%)</dt><dd>{rupees(gst.cgstAmount)}</dd></div>
                                <div><dt>SGST (9%)</dt><dd>{rupees(gst.sgstAmount)}</dd></div>
                                <div className="total"><dt>Total</dt><dd>{rupees(total)}</dd></div>
                            </dl>
                            {needsRate
                                ? <p role="status">Choose a rate for every service to continue.</p>
                                : <Link className="pb-btn pb-btn-main" to="/checkout">Go to checkout</Link>}
                        </aside>
                    </div>
                )}
            </div>
        </div>
    )
}

export default CartView
