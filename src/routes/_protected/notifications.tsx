import { createFileRoute } from '@tanstack/react-router'
import { NotificationsPage } from '@/components/Booking/NotificationsPage'

export const Route = createFileRoute('/_protected/notifications')({
  component: NotificationsPage,
})
