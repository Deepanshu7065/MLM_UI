import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useStore } from "@tanstack/react-store"
import { ArrowRight, Wallet } from "lucide-react"
import { useGetWallet } from "@/hooks/earning.mutate"
import { useGetUserOrder } from "@/hooks/Order.mutate"
import { useTheme } from "@/theme/ThemeProvider"
import { userStore } from "@/store/user.store"
import { bookingMode, useBookings } from "@/hooks/booking"
import { BookButton, CartBar } from "./Courses/CartControls"
import { ServiceGrid } from "./Courses/ServiceGrid"
import { orderDate } from "./Order/orderStatus"
import { BookingCard, OrderCard } from "./Booking/BookingCard"
import { GoodToKnow } from "./Booking/BookingGuide"
import { NextVisit } from "./Booking/NextVisit"
import { PreviewBar } from "./Booking/PreviewBar"
import WithdrawModal from "./RequestPaymentModal"
import "@/components/public/public.css"

export const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)

export const UserDashboard = () => {
  const { data } = useGetWallet()
  const off = bookingMode === "off"
  const orders = useGetUserOrder()
  const bookings = useBookings("mine")
  const user = useStore(userStore, (s) => s.user)
  const { theme } = useTheme()
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false)

  const stats = (data as any)?.wallet
  const transactions: any[] = (data as any)?.transactions ?? []
  const recentOrders: any[] = (orders.data?.orders ?? []).slice(0, 2)
  const recentBookings = (bookings.data ?? []).slice(0, 2)
  const hasRecent = (off ? recentOrders : recentBookings).length > 0

  // The rates come from the server, so this always matches what is actually paid.
  const rates = (data as any)?.commissionPercent
  const rate = (n?: number) => (n ? `, ${n}%` : "")

  const money = [
    { title: "Wallet balance", value: stats?.balance },
    { title: "Total earned", value: stats?.totalEarned },
    { title: `Direct income (L1${rate(rates?.level1)})`, value: stats?.level1Earnings },
    { title: `Indirect income (L2${rate(rates?.level2)})`, value: stats?.level2Earnings },
  ]

  return (
    <div className="pb">
      <div className="pb-wrap pb-app">
        <div className="db-top db-short">
        <section className="db-hero">
          <div>
            <h1>Hello{user?.name ? `, ${user.name.split(" ")[0]}` : ""}</h1>
            <p>What needs cleaning today?</p>
          </div>
          <img src="/assets/cleaning/hero.webp" alt="" />
        </section>
        <div className="pb-actions db-actions">
          <Link className="pb-btn pb-btn-main" to="/book-service">Book a service</Link>
          <Link className="pb-btn pb-btn-line" to="/orders">My bookings</Link>
        </div>
        </div>
        <div style={{ marginTop: "1rem" }}><PreviewBar /></div>

        <div className="db-first">
        <NextVisit />

        <section className="pb-block db-book">
          <div className="pb-top">
            <div>
              <h2>Book your next clean</h2>
              <p>Prices include GST. Add to cart here, or open a service for details.</p>
            </div>
            <Link className="pb-link" to="/book-service">All services <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <ServiceGrid limit={3} phone="swipe" detailPath="/book-service/$id" action={(s) => <BookButton service={s} />} />
        </section>
        </div>

        <section className="pb-block">
          <div className="pb-top">
            <h2>Recent bookings</h2>
            {hasRecent && (
              <Link className="pb-link" to="/orders">See all <ArrowRight size={16} aria-hidden /></Link>
            )}
          </div>
          {(off ? orders : bookings).isLoading ? (
            <p className="pb-muted">Loading bookings...</p>
          ) : hasRecent ? (
            <div className="pb-card-list">
              {off
                ? recentOrders.map((o) => <OrderCard key={o.orderId} order={o} />)
                : recentBookings.map((b) => <BookingCard key={b.orderId} booking={b} scope="mine" />)}
            </div>
          ) : (
            <p className="pb-muted">You have not booked a service yet.</p>
          )}
        </section>

        <GoodToKnow />

        <section className="pb-block">
          <div className="pb-top">
            <h2>Referral earnings</h2>
            <button type="button" className="pb-btn pb-btn-line pb-btn-sm" onClick={() => setIsWithdrawModalOpen(true)}>
              <Wallet size={16} aria-hidden /> Withdraw
            </button>
          </div>
          <dl className="db-money">
            {money.map((m) => (
              <div key={m.title}><dt>{m.title}</dt><dd>₹{fmt(Number(m.value ?? 0))}</dd></div>
            ))}
          </dl>

          {transactions.length > 0 && (
            <div className="pb-table" style={{ marginTop: "1.25rem" }}>
              <table>
                <thead><tr><th>Customer</th><th>Level</th><th>Date</th><th className="num">Income</th></tr></thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{tx.buyer?.name ?? "-"}</td>
                      <td>L{tx.level}</td>
                      <td>{orderDate(tx.created_at)}</td>
                      <td className="num">₹{fmt(parseFloat(tx.amount))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <CartBar />
      </div>
      <WithdrawModal
        userId={transactions[0]?.userId}
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        balance={stats?.balance || 0}
        isDark={theme === "dark"}
      />
    </div>
  )
}
