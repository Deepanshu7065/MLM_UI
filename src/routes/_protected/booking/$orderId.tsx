import { createFileRoute } from '@tanstack/react-router'
import { BookingDetails } from '@/components/Booking/BookingDetails'

export const Route = createFileRoute('/_protected/booking/$orderId')({
  component: BookingDetails,
})
