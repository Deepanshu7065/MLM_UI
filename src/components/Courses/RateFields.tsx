import { Plus, Trash2 } from "lucide-react"
import { newRate, type RateRow } from "./rateRows"
import "@/components/public/public.css"

export function RateFields({ rows, onChange }: { rows: RateRow[]; onChange: (rows: RateRow[]) => void }) {
    const many = rows.length > 1
    const edit = (key: string, change: Partial<RateRow>) =>
        onChange(rows.map((r) => (r.key === key ? { ...r, ...change } : r)))

    return (
        <fieldset className="rt-fields pb-full">
            <legend>{many ? "Rates in ₹, including GST" : "Price in ₹, including GST"}</legend>
            {rows.map((r, i) => (
                <div key={r.key} className={many ? "many" : ""}>
                    {many && (
                        <input
                            value={r.label} maxLength={60} required placeholder={`For example ${i + 1} BHK`}
                            aria-label={`Name of rate ${i + 1}`} onChange={(e) => edit(r.key, { label: e.target.value })}
                        />
                    )}
                    <input
                        value={r.price} type="number" min="1" max="10000000" step="1" inputMode="numeric" required placeholder="Price"
                        aria-label={many ? `Price of rate ${i + 1}` : "Price"} onChange={(e) => edit(r.key, { price: e.target.value })}
                    />
                    {many && (
                        <button
                            type="button" className="pb-btn pb-btn-danger pb-btn-sm" aria-label={`Remove rate ${i + 1}`}
                            onClick={() => onChange(rows.filter((x) => x.key !== r.key))}
                        >
                            <Trash2 size={16} aria-hidden />
                        </button>
                    )}
                </div>
            ))}
            {rows.length < 20 && (
                <button type="button" className="pb-btn pb-btn-line pb-btn-sm" onClick={() => onChange([...rows, newRate()])}>
                    <Plus size={16} aria-hidden /> {many ? "Add another rate" : "Add more rates"}
                </button>
            )}
            <p className="pb-muted">
                {many
                    ? "The customer chooses one of these when booking."
                    : "Add more rates if the price depends on size or type. The customer then chooses one when booking."}
            </p>
        </fieldset>
    )
}
