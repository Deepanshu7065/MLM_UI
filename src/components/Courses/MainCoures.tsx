import { Link } from "@tanstack/react-router"
import { GoodToKnow, HowBookingWorks } from "../Booking/BookingGuide"
import { BookButton, CartBar } from "./CartControls"
import { ServiceGrid } from "./ServiceGrid"
import "@/components/public/public.css"

function MainCourses() {
    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <div className="db-top sv-phone-top">
                <section className="db-hero" style={{ marginBottom: "2rem" }}>
                    <div>
                        <h1>Book a service</h1>
                        <p>Add what you need and pay once.</p>
                    </div>
                    <img src="/assets/cleaning/kitchen.webp" alt="" />
                </section>
                <Link className="pb-btn pb-btn-line pb-btn-sm mob-only" to="/orders">My bookings</Link>
                </div>
                <ServiceGrid searchable phone="list" detailPath="/book-service/$id" action={(s) => <BookButton service={s} />} />
                <HowBookingWorks />
                <GoodToKnow />
                <CartBar />
            </div>
        </div>
    )
}

export default MainCourses
