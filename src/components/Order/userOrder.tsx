import { Link } from '@tanstack/react-router';
import { bookingMode } from '@/hooks/booking';
import { useGetUserOrder } from '@/hooks/Order.mutate';
import { BookingList } from '../Booking/BookingList';
import { onImageError, rupees, serviceImage } from '../Courses/serviceUtils';
import { orderDate, paymentLabel, statusClass } from './orderStatus';
import '@/components/public/public.css';
import '@/components/Booking/booking.css';

const Empty = () => (
    <>
        <h2>No bookings yet</h2>
        <p>Your booked services, visit times and invoices will show here.</p>
        <Link className="pb-btn pb-btn-main" to="/book-service">Book a service</Link>
    </>
);

// Used while the booking endpoints are not live: plain list of paid orders.
const OrdersOnly = () => {
    const { data, isLoading } = useGetUserOrder();
    const orders: any[] = data?.orders ?? [];

    return (
        <div className="pb">
            <div className="pb-wrap pb-app" style={{ maxWidth: '62rem' }}>
                <div className="pb-top">
                    <div>
                        <h1>My bookings</h1>
                        <p>To set a visit time, raise a ticket with your booking number.</p>
                    </div>
                    <Link className="pb-btn pb-btn-line" to="/mycontact">Raise a ticket</Link>
                </div>
                {isLoading ? (
                    <div className="sv-skel" aria-label="Loading bookings" />
                ) : orders.length === 0 ? (
                    <div className="pb-empty"><Empty /></div>
                ) : (
                    <div className="pb-card-list">
                        {orders.map((o) => (
                            <article key={o.orderId} className="bk-row">
                                <img src={serviceImage(o.ordered_courses?.[0]?.image)} onError={onImageError} alt="" />
                                <div>
                                    <h2>
                                        <Link to="/booking/$orderId" params={{ orderId: String(o.orderId) }}>
                                            {o.ordered_courses?.map((s: any) => s.course_name).join(', ') || 'Service'}
                                        </Link>
                                    </h2>
                                    <div className="pb-muted">#{o.orderId}, {orderDate(o.created_at)}</div>
                                </div>
                                <div className="bk-row-end">
                                    <span className={`pb-status ${statusClass(o.status)}`}>{paymentLabel(o.status)}</span>
                                    <strong>{rupees(o.totalAmount)}</strong>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const UserOrder = () =>
    bookingMode === 'off' ? (
        <OrdersOnly />
    ) : (
        <BookingList
            scope="mine"
            title="My bookings"
            intro="Choose visit times, follow the work and see photos."
            empty={<Empty />}
        />
    );

export default UserOrder;
