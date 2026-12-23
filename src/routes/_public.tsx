import { NavList } from '@/components/Layout/NavList'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_public')({
  beforeLoad: ({ location }) => {
    // About, contact and the policy pages stay open to logged-in users.
    if (!localStorage.getItem("token")) return;
    if (location.pathname.startsWith("/home")) throw redirect({ to: "/dashboard" });
    if (/^\/(services|courses)/.test(location.pathname)) throw redirect({ to: "/book-service" });
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <div className="">
        <NavList />
        <main className="flex-1 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
