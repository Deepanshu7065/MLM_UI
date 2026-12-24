import { OrderApi } from "@/Apis/OrderApi/order"
import { userStore } from "@/store/user.store"
import type { Booking, BookingApi, BookingStatus, Person } from "./types"

/**
 * Preview only: real orders are read from the server, but visit details, status and
 * photos live in this browser until the booking endpoints exist. Sample bookings are
 * added so every screen can be tried.
 */
const KEY = "dm_booking_preview"
type Saved = { changes: Record<string, Partial<Booking>>; employees: Person[] }

const SAMPLE_EMPLOYEES: Person[] = [
    { userId: "SAMPLE-E1", name: "Sample Employee 1", phone: "0000000001" },
    { userId: "SAMPLE-E2", name: "Sample Employee 2", phone: "0000000002" },
]

const read = (): Saved => {
    try {
        return { changes: {}, employees: SAMPLE_EMPLOYEES, ...JSON.parse(localStorage.getItem(KEY) || "{}") }
    } catch {
        return { changes: {}, employees: SAMPLE_EMPLOYEES }
    }
}

const write = (data: Saved) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
        throw new Error("Preview storage is full. Remove a photo and try again.")
    }
}

const dayFromNow = (days: number) => {
    const d = new Date()
    d.setDate(d.getDate() + days)
    if (d.getDay() === 0) d.setDate(d.getDate() + 1)
    return d.toLocaleDateString("en-CA")
}
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString()

const samples = (): Booking[] => {
    const service = (id: number, course_name: string, price: number, duration: number, lesson: number, image: string) => ({
        id, course_name, price, duration, lesson, category_id: "", description: "Sample service for preview.",
        image: `/assets/cleaning/${image}.webp`,
    })
    const base = {
        paymentStatus: "completed" as const,
        customer: { userId: "SAMPLE-C1", name: "Sample Customer", phone: "0000000000" },
        payment: { payment_method: "upi", payment_id: "sample" },
        photos: [], visit: null, employee: null, sample: true,
    }
    const visit = {
        slot: "11:00-13:00", address: "Sample address, Gurugram", phone: "0000000000", notes: "Sample note: gate no. 2",
    }
    return [
        {
            ...base, orderId: 900001, status: "needs_schedule", totalAmount: 899, created_at: hoursAgo(2),
            services: [service(1, "Water Tank Cleaning", 899, 2, 2, "water-tank")],
            events: [{ status: "needs_schedule", at: hoursAgo(2) }],
        },
        {
            ...base, orderId: 900002, status: "confirmed", totalAmount: 2499, created_at: hoursAgo(30),
            services: [service(2, "Full Home Cleaning", 2499, 5, 3, "homes")],
            visit: { ...visit, date: dayFromNow(1) }, employee: SAMPLE_EMPLOYEES[0],
            events: [
                { status: "needs_schedule", at: hoursAgo(30) },
                { status: "requested", at: hoursAgo(29) },
                { status: "confirmed", at: hoursAgo(20) },
            ],
        },
        {
            ...base, orderId: 900003, status: "completed", totalAmount: 4999, created_at: hoursAgo(120),
            services: [service(3, "Office Cleaning", 4999, 6, 4, "office")],
            visit: { ...visit, date: dayFromNow(-3) }, employee: SAMPLE_EMPLOYEES[1],
            events: (["needs_schedule", "requested", "confirmed", "on_the_way", "in_progress", "completed"] as BookingStatus[])
                .map((status, i) => ({ status, at: hoursAgo(120 - i * 9) })),
            photos: [
                { id: "s1", kind: "before", url: "/assets/cleaning/offices.webp", at: hoursAgo(84) },
                { id: "s2", kind: "after", url: "/assets/cleaning/office.webp", at: hoursAgo(75) },
            ],
        },
    ]
}

// Same moment as BOOKINGS_START in the server's bookingService.js.
const BOOKINGS_START = new Date("2026-12-23T13:11:00+05:30")

const fromOrder = (o: any): Booking => ({
    orderId: o.orderId,
    status: new Date(o.created_at) < BOOKINGS_START ? "closed" : o.status === "cancelled" ? "cancelled" : "needs_schedule",
    paymentStatus: o.status,
    totalAmount: Number(o.totalAmount),
    created_at: o.created_at,
    services: o.ordered_courses ?? [],
    customer: { userId: o.userId, name: o.user?.name ?? "", email: o.user?.email, phone: o.payment?.phone },
    visit: null,
    employee: null,
    events: [{ status: "needs_schedule", at: o.created_at }],
    photos: [],
    payment: o.payment,
    order: o,
})

const all = async (scope: "mine" | "all"): Promise<Booking[]> => {
    // The admin order list answers 403 to everyone else, and a 403 logs the user out.
    const isRealAdmin = userStore.state.user?.role === "admin"
    const res = scope === "all" && isRealAdmin ? await OrderApi.getOrder() : await OrderApi.getUserOrder()
    const { changes } = read()
    return [...(res?.orders ?? []).map(fromOrder), ...samples()]
        .map((b: Booking) => ({ ...b, ...changes[b.orderId] }))
}

const find = async (orderId: number) => (await all("all")).find((b) => b.orderId === orderId) ?? null

const change = async (orderId: number, make: (b: Booking) => Partial<Booking>) => {
    const booking = await find(orderId)
    if (!booking) throw new Error("Booking not found")
    const saved = read()
    saved.changes[orderId] = { ...saved.changes[orderId], ...make(booking) }
    write(saved)
}

const moveTo = (b: Booking, status: BookingStatus): Partial<Booking> => ({
    status,
    events: [...b.events, { status, at: new Date().toISOString() }],
})

const shrink = async (file: File) => {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.7)
}

export const previewBookingApi: BookingApi = {
    list: async (scope) => {
        const list = await all(scope === "mine" ? "mine" : "all")
        return scope === "assigned" ? list.filter((b) => b.employee) : list
    },
    get: find,
    schedule: (orderId, visit) =>
        change(orderId, (b) => ({ ...moveTo(b, "requested"), visit, employee: null })),
    cancel: (orderId) => change(orderId, (b) => moveTo(b, "cancelled")),
    confirm: (orderId, { date, slot, employeeId }) =>
        change(orderId, (b) => ({
            ...(b.status === "confirmed" ? {} : moveTo(b, "confirmed")),
            visit: { ...b.visit!, date, slot },
            employee: read().employees.find((e) => e.userId === employeeId) ?? null,
        })),
    setStatus: (orderId, status) => change(orderId, (b) => moveTo(b, status)),
    addPhoto: async (orderId, kind, file) => {
        const url = await shrink(file)
        await change(orderId, (b) => ({
            photos: [...b.photos, { id: crypto.randomUUID?.() ?? String(Date.now()), kind, url, at: new Date().toISOString() }],
        }))
    },
    removePhoto: (orderId, photoId) =>
        change(orderId, (b) => ({ photos: b.photos.filter((p) => p.id !== photoId) })),
    employees: async () => read().employees,
    setEmployee: async (user, isEmployee) => {
        const saved = read()
        const others = saved.employees.filter((e) => e.userId !== user.userId)
        write({ ...saved, employees: isEmployee ? [...others, user] : others })
    },
}
