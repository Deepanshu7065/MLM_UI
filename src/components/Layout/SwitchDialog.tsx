import { useEffect, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Search, X } from "lucide-react"
import type { BookingRole } from "@/Apis/Booking/types"
import { bookingMode, setPreviewRole, useBookingRole } from "@/hooks/booking"
import { api } from "@/lib/api"
import { SwitchUserButton } from "./SwitchUser"
import "@/components/public/public.css"

type Person = { userId: string; name: string; email: string; phone: string; role: string }

const ROLES: { value: BookingRole; label: string }[] = [
    { value: "admin", label: "Admin" },
    { value: "user", label: "Customer" },
    { value: "employee", label: "Employee" },
]
const SHOWN = 50

/** Opened from the menu, for admins only. */
export function SwitchDialog({ onClose }: { onClose: () => void }) {
    const ref = useRef<HTMLDialogElement>(null)
    const role = useBookingRole()
    const [search, setSearch] = useState("")
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["switch-users"],
        queryFn: async () => (await api.get("/all-users")).data.users as Person[],
        staleTime: 60_000,
    })

    useEffect(() => {
        const dialog = ref.current
        dialog?.showModal()
        return () => dialog?.close()
    }, [])

    const text = search.trim().toLowerCase()
    const people = (data ?? [])
        .filter((p) => p.role !== "admin")
        .filter((p) => [p.name, p.userId, p.phone, p.email].some((v) => String(v ?? "").toLowerCase().includes(text)))

    return (
        <dialog
            ref={ref}
            className="pb sw-dialog"
            aria-labelledby="sw-title"
            onCancel={(e) => { e.preventDefault(); onClose() }}
            onClick={(e) => { if (e.target === ref.current) onClose() }}
        >
            <div className="sw-box">
                <div className="sw-head">
                    <h2 id="sw-title">Switch user</h2>
                    <button type="button" className="sw-close" aria-label="Close" onClick={onClose}><X size={22} aria-hidden /></button>
                </div>

                {bookingMode === "preview" && (
                    <fieldset className="sw-roles">
                        <legend>View pages as</legend>
                        <div>
                            {ROLES.map((r) => (
                                <button key={r.value} type="button" aria-pressed={role === r.value} onClick={() => { setPreviewRole(r.value); onClose() }}>
                                    {r.label}
                                </button>
                            ))}
                        </div>
                        <p>Preview: visit times, status and photos are saved in this browser only.</p>
                    </fieldset>
                )}

                <label className="sw-search">
                    <span>Log in as a user</span>
                    <span>
                        <Search size={18} aria-hidden />
                        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, user ID, phone or email" />
                    </span>
                </label>

                <div className="sw-list">
                    {isLoading ? <p>Loading users...</p>
                        : isError ? <p>Users did not load. <button type="button" className="pb-link" onClick={() => refetch()}>Try again</button></p>
                        : people.length === 0 ? <p>{text ? "No user matches this search." : "No users yet."}</p>
                        : (
                            <ul>
                                {people.slice(0, SHOWN).map((p) => (
                                    <li key={p.userId}>
                                        <div>
                                            <strong>{p.name}</strong>
                                            <span>{p.role === "employee" ? "Employee" : "Customer"}, ID {p.userId}</span>
                                        </div>
                                        <SwitchUserButton userId={p.userId} name={p.name} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    {people.length > SHOWN && <p>Showing {SHOWN} of {people.length}. Search to find the others.</p>}
                </div>
            </div>
        </dialog>
    )
}
