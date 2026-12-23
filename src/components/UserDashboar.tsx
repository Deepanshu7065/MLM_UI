import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useStore } from "@tanstack/react-store"
import { ArrowRight, Wallet } from "lucide-react"
import { useGetWallet } from "@/hooks/earning.mutate"
import { useGetUserOrder } from "@/hooks/Order.mutate"
import { useTheme } from "@/theme/ThemeProvider"
import { userStore } from "@/store/user.store"
import { SERVICES } from "@/components/public/siteInfo"
import { rupees } from "./Courses/serviceUtils"
import { orderDate, paymentLabel, statusClass } from "./Order/orderStatus"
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
  const { data: orderData, isLoading: ordersLoading } = useGetUserOrder()
  const user = useStore(userStore, (s) => s.user)
  const { theme } = useTheme()
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false)

  const stats = (data as any)?.wallet
  const transactions: any[] = (data as any)?.transactions ?? []
  const recent: any[] = (orderData?.orders ?? []).slice(0, 3)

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
        <PreviewBar />
        <section className="db-hero">
          <div>
            <h1>Hello{user?.name ? `, ${user.name.split(" ")[0]}` : ""}</h1>
            <p>What needs cleaning today? Book a service or check on one you have already booked.</p>
            <div className="pb-actions">
              <Link className="pb-btn pb-btn-main" to="/book-service">Book a service</Link>
              <Link className="pb-btn pb-btn-ghost" to="/orders">My bookings</Link>
            </div>
          </div>
          <img src="/assets/cleaning/hero.webp" alt="" />
        </section>

        <NextVisit />

        <section className="pb-block">
          <div className="pb-top"><h2>What we do</h2></div>
          <div className="db-kinds">
            {SERVICES.map((s) => (
              <Link key={s.title} to="/book-service">
                <img src={s.image} alt="" loading="lazy" />
                <span>{s.title}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="pb-block">
          <div className="pb-top">
            <h2>Recent bookings</h2>
            {recent.length > 0 && (
              <Link className="pb-link" to="/orders">See all <ArrowRight size={16} aria-hidden /></Link>
            )}
          </div>
          {ordersLoading ? (
            <p className="pb-muted">Loading bookings...</p>
          ) : recent.length === 0 ? (
            <p className="pb-muted">You have not booked a service yet.</p>
          ) : (
            <div className="pb-table">
              <table>
                <thead><tr><th>Booking</th><th>Date</th><th>Payment</th><th className="num">Total</th></tr></thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.orderId}>
                      <td><Link className="pb-link" to="/booking/$orderId" params={{ orderId: String(o.orderId) }}>#{o.orderId}</Link></td>
                      <td>{orderDate(o.created_at)}</td>
                      <td><span className={`pb-status ${statusClass(o.status)}`}>{paymentLabel(o.status)}</span></td>
                      <td className="num">{rupees(o.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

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
