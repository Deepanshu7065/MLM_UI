import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowLeft, Check, LoaderCircle, Lock } from "lucide-react"
import type { CoursesState } from "../Courses/addCourseStore"
import { onImageError, rupees, serviceImage } from "../Courses/serviceUtils"
import "@/components/public/public.css"
import "@/components/CheckStatus/phonePayments.css"

const STATES = ["Haryana", "Delhi", "Punjab", "Uttar Pradesh", "Rajasthan", "Maharashtra", "Gujarat", "Karnataka", "West Bengal", "Other"]
const STEPS = ["Details", "Payment", "Done"]

type Details = { firstName: string; lastName: string; email: string; phone: string; state: string }

type Props = {
    step: number
    setStep: (step: number) => void
    loading: boolean
    isProcessing: boolean
    cart: CoursesState["cart"]
    details: Details
    setDetails: (details: Details) => void
    isIgst: boolean
    subtotal: number
    gst: number
    total: number
    onNext: () => void
    success: ReactNode
}

/** The checkout on phones. CheckOutPage keeps the data and the payment steps. */
export function PhoneCheckout(p: Props) {
    const { details, setDetails } = p
    const cgst = Math.floor(p.gst / 2)
    const paying = !p.isProcessing && p.step < 3

    if (paying && p.cart.length === 0) {
        return (
            <div className="pb"><div className="pb-wrap pb-app">
                <div className="pb-empty">
                    <h1>Your cart is empty</h1>
                    <p>Add a service first, then come back to pay.</p>
                    <Link className="pb-btn pb-btn-main" to="/book-service">Book a service</Link>
                </div>
            </div></div>
        )
    }

    return (
        <div className="pb pay-page">
            <div className="pb-wrap pb-app">
                <ol className="pay-steps">
                    {STEPS.map((label, i) => (
                        <li key={label} className={p.step > i + 1 || p.step === 3 ? "done" : p.step === i + 1 ? "now" : ""} aria-current={p.step === i + 1 ? "step" : undefined}>
                            <span>{p.step > i + 1 || p.step === 3 ? <Check size={15} strokeWidth={3} aria-hidden /> : i + 1}</span>{label}
                        </li>
                    ))}
                </ol>

                {p.isProcessing ? (
                    <div className="pay-wait" role="status">
                        <LoaderCircle size={44} className="animate-spin" aria-hidden />
                        <h1>Checking your payment</h1>
                        <p>Please keep this page open. It takes a few seconds.</p>
                    </div>
                ) : p.step === 3 ? (
                    <div className="pay-done">{p.success}</div>
                ) : (
                    <form onSubmit={(e) => { e.preventDefault(); if (!p.loading) p.onNext() }}>
                        {p.step === 1 ? (
                            <>
                                <h1>Your details</h1>
                                <div className="pay-fields">
                                    <label>Full name
                                        <input
                                            required autoComplete="name"
                                            value={details.lastName ? `${details.firstName} ${details.lastName}` : details.firstName}
                                            onChange={(e) => setDetails({ ...details, firstName: e.target.value, lastName: "" })}
                                        />
                                    </label>
                                    <label>Email
                                        <input
                                            type="email" required autoComplete="email"
                                            value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })}
                                        />
                                    </label>
                                    <label>State, for GST
                                        <select value={details.state || "Haryana"} onChange={(e) => setDetails({ ...details, state: e.target.value })}>
                                            {STATES.map((s) => <option key={s} value={s}>{s === "Other" ? "Other state" : s}</option>)}
                                        </select>
                                    </label>
                                </div>
                            </>
                        ) : (
                            <>
                                <h1>Review and pay</h1>
                                <div className="pay-who">
                                    <div>
                                        <strong>{`${details.firstName} ${details.lastName}`.trim()}</strong>
                                        <span>{details.email}</span>
                                        <span>{details.state || "Haryana"}</span>
                                    </div>
                                    <button type="button" className="pb-link" disabled={p.loading} onClick={() => p.setStep(1)}>Edit</button>
                                </div>
                            </>
                        )}

                        <section className="pay-order">
                            <h2>Your order</h2>
                            <ul>
                                {p.cart.map((item) => (
                                    <li key={item.id}>
                                        <img src={serviceImage(item.course.image)} onError={onImageError} alt="" />
                                        <div>
                                            <strong>{item.course.course_name}</strong>
                                            {item.course.rate_label && <span>{item.course.rate_label}</span>}
                                            {(item.course as any).category_id && <span>SAC {(item.course as any).category_id}</span>}
                                        </div>
                                        <b>{rupees(item.course.price)}</b>
                                    </li>
                                ))}
                            </ul>
                            <dl>
                                <div><dt>Subtotal, without GST</dt><dd>{rupees(p.subtotal)}</dd></div>
                                {p.isIgst
                                    ? <div><dt>IGST (18%)</dt><dd>{rupees(p.gst)}</dd></div>
                                    : <>
                                        <div><dt>CGST (9%)</dt><dd>{rupees(cgst)}</dd></div>
                                        <div><dt>SGST (9%)</dt><dd>{rupees(p.gst - cgst)}</dd></div>
                                    </>}
                                <div className="total"><dt>Total</dt><dd>{rupees(p.total)}</dd></div>
                            </dl>
                        </section>

                        {p.step === 2 && (
                            <p className="pay-note"><Lock size={18} aria-hidden /> Pay by UPI, card, net banking or wallet. Cashfree's secure payment window opens next.</p>
                        )}

                        <div className="pay-bar">
                            {p.step === 2 && (
                                <button type="button" className="pay-back" aria-label="Back to your details" disabled={p.loading} onClick={() => p.setStep(1)}><ArrowLeft size={22} aria-hidden /></button>
                            )}
                            {p.step === 1 && <div><strong>{rupees(p.total)}</strong><small>Including GST</small></div>}
                            <button type="submit" className="pb-btn pb-btn-main" disabled={p.loading}>
                                {p.loading ? "Opening payment..." : p.step === 1 ? "Continue" : `Pay ${rupees(p.total)}`}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}
