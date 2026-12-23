import { createFileRoute } from '@tanstack/react-router'
import { PolicyPage } from '@/components/public/PolicyPage'

export const Route = createFileRoute('/_public/refund-policy')({
  component: RefundComponent,
})

function RefundComponent() {
  return (
    <PolicyPage title="Payment & Refund Policy">
      <ul>
        <li>Payments can be made online.</li>
        <li>
          If you cancel within 24 hours of payment and work has not started, your amount will be
          refunded after deducting a 2% platform fee.
        </li>
        <li>Once work has started, the payment is non-refundable.</li>
        <li>
          Service complaints should be reported within 24 hours, and we will arrange rework where
          justified.
        </li>
        <li>Approved refunds are processed within 7 working days.</li>
      </ul>
    </PolicyPage>
  )
}
