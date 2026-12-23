import { useState, type FormEvent } from "react"
import { Link } from "@tanstack/react-router"
import { useBookingAction, useEmployees } from "@/hooks/booking"
import { useStore } from "@tanstack/react-store"
import { userStore } from "@/store/user.store"
import type { Booking } from "@/Apis/Booking/types"
import { isoDay, isSunday, SLOTS } from "./bookingFlow"

const values = (form: HTMLFormElement) => {
    const data = new FormData(form)
    return (key: string) => String(data.get(key) ?? "").trim()
}

function DateAndSlot({ booking, minDay }: { booking: Booking; minDay: number }) {
    return (
        <>
            <div className="pb-fields">
                <label>
                    Date
                    <input
                        type="date" name="date" required min={isoDay(minDay)} max={isoDay(60)}
                        defaultValue={booking.visit?.date.slice(0, 10)}
                    />
                </label>
            </div>
            <fieldset className="bk-slots">
                <legend>Arrival time</legend>
                <div>
                    {SLOTS.map((s) => (
                        <label key={s.value}>
                            <input type="radio" name="slot" value={s.value} required defaultChecked={booking.visit?.slot === s.value} />
                            {s.label}
                        </label>
                    ))}
                </div>
            </fieldset>
        </>
    )
}

export function ScheduleForm({ booking, onDone }: { booking: Booking; onDone: () => void }) {
    const user = useStore(userStore, (s) => s.user)
    const [error, setError] = useState("")
    const save = useBookingAction("schedule", "Visit time requested")

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const get = values(e.currentTarget)
        if (isSunday(get("date"))) return setError("We are closed on Sundays. Please choose another day.")
        setError("")
        save.mutate(
            [booking.orderId, { date: get("date"), slot: get("slot"), address: get("address"), phone: get("phone"), notes: get("notes") }],
            { onSuccess: onDone },
        )
    }

    return (
        <form className="bk-form" onSubmit={submit}>
            <DateAndSlot booking={booking} minDay={1} />
            <div className="pb-fields">
                <label>
                    Full address
                    <textarea
                        name="address" required minLength={10} maxLength={400} autoComplete="street-address"
                        style={{ minHeight: "5rem" }} defaultValue={booking.visit?.address}
                    />
                </label>
                <label>
                    Phone number at the site
                    <input
                        name="phone" type="tel" required pattern="[0-9+ ]{10,16}" title="Enter at least 10 digits"
                        autoComplete="tel" defaultValue={booking.visit?.phone ?? booking.customer.phone ?? user?.phone}
                    />
                </label>
                <label>
                    Notes for the team (optional)
                    <input name="notes" maxLength={300} placeholder="Gate number, parking, pets" defaultValue={booking.visit?.notes} />
                </label>
            </div>
            {error && <p className="bk-error" role="alert">{error}</p>}
            <button className="pb-btn pb-btn-main" disabled={save.isPending}>
                {save.isPending ? "Saving..." : "Request this time"}
            </button>
        </form>
    )
}

export function ConfirmForm({ booking }: { booking: Booking }) {
    const { data: employees, isLoading } = useEmployees()
    const [error, setError] = useState("")
    const save = useBookingAction("confirm", "Visit confirmed")

    if (!isLoading && !employees?.length) {
        return <p className="pb-muted">Add an employee first. <Link className="pb-link" to="/employees">Open Employees</Link></p>
    }

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const get = values(e.currentTarget)
        if (isSunday(get("date"))) return setError("Sunday is closed. Choose another day.")
        setError("")
        save.mutate([booking.orderId, { date: get("date"), slot: get("slot"), employeeId: get("employeeId") }])
    }

    return (
        <form className="bk-form" onSubmit={submit}>
            <DateAndSlot booking={booking} minDay={0} />
            <div className="pb-fields">
                <label>
                    Employee
                    <select key={employees?.length} name="employeeId" required defaultValue={booking.employee?.userId ?? ""}>
                        <option value="" disabled>Choose an employee</option>
                        {employees?.map((e) => <option key={e.userId} value={e.userId}>{e.name} ({e.userId})</option>)}
                    </select>
                </label>
            </div>
            {error && <p className="bk-error" role="alert">{error}</p>}
            <button className="pb-btn pb-btn-main" disabled={save.isPending}>
                {save.isPending ? "Saving..." : booking.status === "confirmed" ? "Save changes" : "Confirm visit"}
            </button>
        </form>
    )
}
