import { createFileRoute, Outlet, redirect, useLocation } from '@tanstack/react-router'
import { Navbar } from '@/components/Layout/Navbar'
import { GetSingleUser } from '@/hooks/useUser'
import { useEffect } from 'react'
import { setUser, userStore } from '@/store/user.store'
import { useStore } from '@tanstack/react-store'
import { useBookingRole } from '@/hooks/booking'
import { isSwitched, rememberPage } from '@/lib/session'
import { NoAccess } from '@/components/Booking/NoAccess'
import { PageError } from '@/components/Layout/NotFound'
import { SwitchedBar } from '@/components/Layout/SwitchUser'
import { courseActions } from '@/components/Courses/addCourseStore'
import { useGetCart } from '@/hooks/cart.mutate'
import { useTheme } from '@/theme/ThemeProvider'

const ADMIN_PAGES = [
  '/admin-dashboard', '/add-service', '/payments', '/all-users', '/all-orders',
  '/employees', '/notifications', '/admin-ticket', '/withdrawal-history',
]

export const Route = createFileRoute('/_protected')({
  beforeLoad: ({ location, preload }) => {
    const token = localStorage.getItem('token')
    if (!token) {
      if (!preload) rememberPage(location.pathname)
      throw redirect({ to: '/sign-in' })
    }
  },
  component: ProtectedLayout,
})

function ProtectedLayout() {
  const { theme } = useTheme();

  const rawUserId = localStorage.getItem('auth')
  const userId = rawUserId ? JSON.parse(rawUserId) : null

  const { data: userData, isPending, isError } = GetSingleUser({
    userId: userId?.userId
  })

  const { data: cartData } = useGetCart({
    userId: userId?.userId
  })

  useEffect(() => {
    if (cartData) {
      courseActions.setCart(cartData)
    }
  }, [cartData])

  useEffect(() => {
    if (userData && !isPending) {
      setUser(userData.user)
    }
  }, [isPending, userData])

  // Wait for the store, because every page reads the role from it.
  const user = useStore(userStore, (s) => s.user)
  const role = useBookingRole()
  const pathname = useLocation({ select: (l) => l.pathname.replace(/\/$/, '') })
  const blocked = role !== 'admin' && ADMIN_PAGES.includes(pathname)

  if (isError && !userData) return <PageError />

  if (isPending || !userData || !user || user.userId !== userData.user.userId) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: theme === 'dark' ? '#0f172a' : '#fff',
          gap: '20px',
        }}
      >
        {/* Loader Image */}
        <img
          src="/assets/dm-logo.webp"
          alt="Loading..."
          style={{
            width: '250px',
            height: 'auto',
            borderRadius: '12px',
          }}
        />
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minWidth: 0,
        }}
      >
        <Navbar />
        <SwitchedBar name={user.name} role={user.role} />

        <main
          style={{
            flex: 1,
            backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc',
            paddingBottom: isSwitched() ? '5.5rem' : undefined,
          }}
        >
          {blocked ? <NoAccess who="admins" /> : <Outlet />}
        </main>
      </div>
    </div>
  )
}