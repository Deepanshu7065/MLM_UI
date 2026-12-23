export const isPaid = (status?: string) =>
    ["success", "completed"].includes((status ?? "").toLowerCase())

export const statusClass = (status?: string) =>
    isPaid(status) ? "good" : (status ?? "").toLowerCase() === "pending" ? "wait" : "bad"

export const orderDate = (value: string) =>
    new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })

// In orders, "completed" means the payment went through, not that the work is done.
export const paymentLabel = (status?: string) =>
    isPaid(status) ? "Paid" : (status ?? "").toLowerCase() === "pending" ? "Payment pending" : status || "Unknown"
