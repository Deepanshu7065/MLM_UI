export type RateRow = { key: string; id?: number; label: string; price: string }

let nextKey = 0
export const newRate = (rate: Partial<RateRow> = {}): RateRow => ({ label: "", price: "", ...rate, key: `r${nextKey++}` })

/** Rows for the form: the service's rates, or one row with its single price. */
export const ratesOf = (service?: any): RateRow[] =>
    service?.rates?.length
        ? service.rates.map((r: any) => newRate({ id: r.id, label: r.label, price: String(r.price) }))
        : [newRate({ price: service?.price != null ? String(service.price) : "" })]

/** One row is a plain price. Two or more are rates the customer chooses from. */
export const appendRates = (fd: FormData, rows: RateRow[]) => {
    const many = rows.length > 1
    fd.append("price", String(Math.min(...rows.map((r) => Number(r.price)))))
    fd.append("rates", JSON.stringify(many ? rows.map((r) => ({ id: r.id, label: r.label.trim(), price: Number(r.price) })) : []))
}

/** Same checks as the server, so the admin sees the problem before anything is uploaded. */
export const rateProblem = (rows: RateRow[]) => {
    if (rows.length < 2) return ""
    const names = rows.map((r) => r.label.trim().toLowerCase())
    if (names.some((n) => !n)) return "Give every rate a name."
    if (new Set(names).size < names.length) return "Two rates have the same name."
    return ""
}
