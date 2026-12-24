import { rupees } from "./serviceUtils"

/** Radio list of a service's rates. Needs a choice before the form around it can be sent. */
export function RatePicker({ service, value, onChange, disabled }: {
    service: any
    value: number | null
    onChange: (rateId: number) => void
    disabled?: boolean
}) {
    return (
        <fieldset className="rt-pick" disabled={disabled}>
            <legend>Choose a rate</legend>
            {service.rates.map((r: any) => (
                <label key={r.id}>
                    <input type="radio" name={`rate-${service.id}`} required checked={value === r.id} onChange={() => onChange(r.id)} />
                    <span>{r.label}</span>
                    <strong>{rupees(r.price)}</strong>
                </label>
            ))}
        </fieldset>
    )
}
