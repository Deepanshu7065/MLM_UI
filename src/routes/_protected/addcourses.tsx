import { createFileRoute, redirect } from '@tanstack/react-router'

// Old address, kept so existing links and the payment screens still work.
export const Route = createFileRoute('/_protected/addcourses')({
  beforeLoad: () => {
    throw redirect({ to: '/add-service', replace: true })
  },
})
