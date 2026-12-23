import { createFileRoute, redirect } from '@tanstack/react-router'

// Old address, kept so existing links and the payment screens still work.
export const Route = createFileRoute('/_public/courses/$id')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/services/$id', params, replace: true })
  },
})
