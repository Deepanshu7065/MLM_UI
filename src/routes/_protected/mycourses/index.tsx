import { createFileRoute, redirect } from '@tanstack/react-router'

// Old address, kept so existing links and the payment screens still work.
export const Route = createFileRoute('/_protected/mycourses/')({
  beforeLoad: () => {
    throw redirect({ to: '/book-service', replace: true })
  },
})
