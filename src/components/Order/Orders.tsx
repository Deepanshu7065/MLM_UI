import { useGetAllOrder } from '@/hooks/Order.mutate';
import { onImageError, rupees, serviceImage, serviceTitle } from '../Courses/serviceUtils';
import { bookingMode } from '@/hooks/booking';
import { BookingList } from '../Booking/BookingList';
import { orderDate, paymentLabel, statusClass } from './orderStatus';
import '@/components/public/public.css';

const OrdersOnly = () => {
    const { data, isLoading } = useGetAllOrder();
    const orders: any[] = data?.orders ?? [];

    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <div className="pb-top">
                    <div>
                        <h1>All bookings</h1>
                        <p>{data?.count ?? orders.length} in total</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="sv-skel" aria-label="Loading bookings" />
                ) : orders.length === 0 ? (
                    <div className="pb-empty">
                        <h2>No bookings yet</h2>
                        <p>New bookings from customers will show here.</p>
                    </div>
                ) : (
                    <div className="pb-card-list">
                        {orders.map((order) => (
                            <section key={order.orderId} className="pb-panel">
                                <div className="pb-card-head">
                                    <div>
                                        <h2>Booking #{order.orderId}</h2>
                                        <span className="pb-muted">{orderDate(order.created_at)}{order.invoice?.invoice_no && `, invoice ${order.invoice.invoice_no}`}</span>
                                    </div>
                                    <span className={`pb-status ${statusClass(order.status)}`}>{paymentLabel(order.status)}</span>
                                </div>

                                <div className="sv-detail">
                                    <div>
                                        {order.ordered_courses?.map((service: any) => (
                                            <div key={service.id} className="pb-line">
                                                <img src={serviceImage(service.image)} onError={onImageError} alt="" />
                                                <div>
                                                    <h3>{serviceTitle(service)}</h3>
                                                    <span className="pb-muted">SAC code: {service.category_id || '-'}</span>
                                                </div>
                                                <strong className="pb-line-end">{rupees(service.price)}</strong>
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <h3>{order.user?.name || 'Customer'}</h3>
                                        <div className="pb-contact-lines">
                                            <span>User ID: {order.userId}</span>
                                            {order.user?.email && <a href={`mailto:${order.user.email}`}>{order.user.email}</a>}
                                            {order.payment?.phone && <a href={`tel:${order.payment.phone}`}>{order.payment.phone}</a>}
                                        </div>
                                        <dl className="pb-facts">
                                            <div className="total"><dt>Total</dt><dd>{rupees(order.totalAmount)}</dd></div>
                                            <div><dt>Paid by</dt><dd>{order.payment?.payment_method?.toUpperCase() || '-'}</dd></div>
                                            <div><dt>Payment ID</dt><dd>{order.payment?.payment_id || '-'}</dd></div>
                                        </dl>
                                    </div>
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const AllOrder = () =>
    bookingMode === 'off' ? (
        <OrdersOnly />
    ) : (
        <BookingList
            scope="all"
            title="All bookings"
            intro="Confirm times, assign employees and check finished work."
            empty={<><h2>No bookings yet</h2><p>New bookings from customers will show here.</p></>}
        />
    );

export default AllOrder;
