import { GoodToKnow, HowBookingWorks } from "../Booking/BookingGuide"
import { BookButton, CartBar } from "./CartControls"
import { ServiceGrid } from "./ServiceGrid"
import "@/components/public/public.css"

function MainCourses() {
    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <section className="db-hero" style={{ marginBottom: "2rem" }}>
                    <div>
                        <h1>Book a service</h1>
                        <p style={{ marginBottom: 0 }}>Add what you need and pay once. Open any service to read what it covers, how long it takes and how many staff come.</p>
                    </div>
                    <img src="/assets/cleaning/window.webp" alt="" />
                </section>
                <ServiceGrid searchable detailPath="/book-service/$id" action={(s) => <BookButton service={s} />} />
                <HowBookingWorks />
                <GoodToKnow />
                <CartBar />
            </div>
        </div>
    )
}

export default MainCourses
