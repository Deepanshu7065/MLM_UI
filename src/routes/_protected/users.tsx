import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/users')({
  beforeLoad: () => {
    throw redirect({ to: '/all-users' })
  },
})
