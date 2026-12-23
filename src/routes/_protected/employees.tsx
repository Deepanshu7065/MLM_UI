import { createFileRoute } from '@tanstack/react-router'
import { EmployeesPage } from '@/components/Booking/EmployeesPage'

export const Route = createFileRoute('/_protected/employees')({
  component: EmployeesPage,
})
