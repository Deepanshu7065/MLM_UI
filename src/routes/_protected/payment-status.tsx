import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { PaymentApi } from '@/Apis/OrderApi/payment'
import '@/components/public/public.css'

// Cashfree sends the customer here after a payment that left our checkout page.
export const Route = createFileRoute('/_protected/payment-status')({
  validateSearch: (s: Record<string, unknown>) => ({ order_id: typeof s.order_id === 'string' ? s.order_id : '' }),
  component: PaymentStatus,
})

function PaymentStatus() {
  const { order_id } = Route.useSearch()
  const queryClient = useQueryClient()
  const paymentId = /^ORDER_(\d+)_\d+$/.exec(order_id)?.[1]

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['payment-status', order_id],
    queryFn: async () => {
      const res = await PaymentApi.verifyPayment({ order_id, payment_db_id: paymentId! })
      for (const key of ['order', 'payment', 'cart', 'bookings']) queryClient.invalidateQueries({ queryKey: [key] })
      return res
    },
    enabled: Boolean(paymentId),
    staleTime: Infinity,
  })
  const notPaid = (error as any)?.response?.status === 400

  return (
    <div className="pb">
      <div className="pb-wrap pb-app">
        {isLoading ? (
          <div className="pb-empty" role="status"><h1>Checking your payment</h1><p>This takes a few seconds.</p></div>
        ) : data?.success ? (
          <div className="pb-empty">
            <h1>Booking confirmed</h1>
            <p>Your payment is received. Your booking number is #{data.order_id}.{data.invoice_no && ` Invoice number: ${data.invoice_no}.`}</p>
            <Link className="pb-btn pb-btn-main" to="/booking/$orderId" params={{ orderId: String(data.order_id) }}>View my booking</Link>
          </div>
        ) : !paymentId ? (
          <div className="pb-empty">
            <h1>Payment not found</h1>
            <p>Your payments and their status are in payment history.</p>
            <Link className="pb-btn pb-btn-main" to="/payment-history">Payment history</Link>
          </div>
        ) : (
          <div className="pb-empty">
            <h1>{notPaid ? 'Payment not completed' : 'We could not check your payment'}</h1>
            <p>If money was deducted, wait a minute and check again before paying a second time.</p>
            <div className="pb-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="pb-btn pb-btn-main" disabled={isFetching} onClick={() => refetch()}>
                {isFetching ? 'Checking...' : 'Check again'}
              </button>
              <Link className="pb-btn pb-btn-line" to="/cart">Go to cart</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
