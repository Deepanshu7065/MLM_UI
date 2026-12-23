import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useStore } from "@tanstack/react-store"
import { EarningApi } from "@/Apis/Earning/earning-api"
import { userStore } from "@/store/user.store"
import { bookingMode, useBookingAction, useBookingRole, useEmployees } from "@/hooks/booking"
import type { Person } from "@/Apis/Booking/types"
import { SwitchUserButton } from "../Layout/SwitchUser"
import { NoAccess } from "./NoAccess"
import { PreviewBar } from "./PreviewBar"
import "@/components/public/public.css"

export function EmployeesPage() {
    const role = useBookingRole()
    if (bookingMode === "off" || role !== "admin") return <NoAccess who="admins" />
    return <Employees />
}

function Employees() {
    const [search, setSearch] = useState("")
    // Only a real admin may ask for the user list; others get a 403, which logs them out.
    const isRealAdmin = useStore(userStore, (s) => s.user?.role === "admin")
    const { data: employees = [], isLoading } = useEmployees()
    const { data: usersData } = useQuery({
        queryKey: ["admin-users"],
        queryFn: () => EarningApi.getAllUsers(),
        enabled: isRealAdmin,
    })
    const save = useBookingAction("setEmployee", "Saved")

    const term = search.trim().toLowerCase()
    const matches: any[] = term.length < 2 ? [] : ((usersData as any)?.users ?? [])
        .filter((u: any) => u.role !== "admin" && !employees.some((e) => e.userId === u.userId))
        .filter((u: any) => `${u.name} ${u.userId} ${u.phone}`.toLowerCase().includes(term))
        .slice(0, 8)

    const row = (p: Person, isEmployee: boolean) => (
        <tr key={p.userId}>
            <td>{p.name}</td>
            <td>{p.userId}</td>
            <td>{p.phone || "-"}</td>
            <td className="num" style={{ whiteSpace: "nowrap" }}>
                {!p.userId.startsWith("SAMPLE") && <><SwitchUserButton userId={p.userId} name={p.name} />{" "}</>}
                <button
                    type="button" disabled={save.isPending}
                    className={`pb-btn pb-btn-sm ${isEmployee ? "pb-btn-danger" : "pb-btn-main"}`}
                    onClick={() => save.mutate([{ userId: p.userId, name: p.name, phone: p.phone }, !isEmployee])}
                >
                    {isEmployee ? "Remove" : "Make employee"}
                </button>
            </td>
        </tr>
    )
    const head = <thead><tr><th>Name</th><th>User ID</th><th>Phone</th><th /></tr></thead>

    return (
        <div className="pb">
            <div className="pb-wrap pb-app" style={{ maxWidth: "62rem" }}>
                <PreviewBar />
                <div className="pb-top"><div><h1>Employees</h1><p>Employees can open their assigned jobs, update status and add work photos.</p></div></div>

                {isLoading ? <div className="sv-skel" aria-label="Loading employees" /> : employees.length === 0 ? (
                    <p className="pb-muted">No employees yet. Search for a user below to add one.</p>
                ) : (
                    <div className="pb-table"><table>{head}<tbody>{employees.map((e) => row(e, true))}</tbody></table></div>
                )}

                <section className="pb-block">
                    <h2>Add an employee</h2>
                    <div className="pb-fields" style={{ marginTop: "0.9rem" }}>
                        <label className="pb-full">
                            Search by name, user ID or phone
                            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
                        </label>
                    </div>
                    <p className="pb-note">The person must first sign up on the website.</p>
                    {term.length >= 2 && (matches.length
                        ? <div className="pb-table"><table>{head}<tbody>{matches.map((u) => row(u, false))}</tbody></table></div>
                        : <p className="pb-muted">No matching user found.</p>)}
                </section>
            </div>
        </div>
    )
}
