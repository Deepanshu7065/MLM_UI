import { createFileRoute } from '@tanstack/react-router'
import { JobsPage } from '@/components/Booking/JobsPage'

export const Route = createFileRoute('/_protected/jobs')({
  component: JobsPage,
})
