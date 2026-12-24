export type BookingStatus =
    | "needs_schedule" // paid, customer has not chosen a time yet
    | "requested"      // customer chose a time, waiting for admin
    | "confirmed"      // admin confirmed the time and assigned an employee
    | "on_the_way"
    | "in_progress"
    | "completed"
    | "cancelled"
    | "closed"         // old course order: payment and invoice only

export type BookingRole = "user" | "employee" | "admin"
export type BookingScope = "mine" | "assigned" | "all"
export type PhotoKind = "before" | "after"

export interface Visit {
    date: string // YYYY-MM-DD
    slot: string // "09:00-11:00"
    address: string
    phone: string
    notes?: string
}

export interface Person {
    userId: string
    name: string
    phone?: string
    email?: string
}

export interface BookingPhoto {
    id: string
    kind: PhotoKind
    url: string
    at: string
}

export interface Booking {
    orderId: number
    status: BookingStatus
    paymentStatus: "pending" | "completed" | "cancelled"
    totalAmount: number
    created_at: string
    services: any[]
    customer: Person
    visit: Visit | null
    employee: Person | null
    events: { status: BookingStatus; at: string }[]
    photos: BookingPhoto[]
    invoice_no?: string | null // made when the payment goes through
    payment?: { payment_method?: string; payment_id?: string } | null
    order?: any // raw order, used by the invoice
    sample?: boolean // preview mode only
}

export interface BookingApi {
    list(scope: BookingScope): Promise<Booking[]>
    get(orderId: number, role: BookingRole): Promise<Booking | null>
    schedule(orderId: number, visit: Visit): Promise<unknown>
    cancel(orderId: number): Promise<unknown>
    confirm(orderId: number, data: { date: string; slot: string; employeeId: string }): Promise<unknown>
    setStatus(orderId: number, status: BookingStatus): Promise<unknown>
    addPhoto(orderId: number, kind: PhotoKind, file: File): Promise<unknown>
    removePhoto(orderId: number, photoId: string): Promise<unknown>
    employees(): Promise<Person[]>
    setEmployee(user: Person, isEmployee: boolean): Promise<unknown>
}
