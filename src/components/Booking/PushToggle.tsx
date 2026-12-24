import { usePush } from "@/hooks/push"
import "./booking.css"

/** On/off switch for booking alerts in this browser. In a menu it is one row, on the page it also has the test button. */
export function PushToggle({ inMenu = false }: { inMenu?: boolean }) {
    const { on, loading, problem, toggle, test } = usePush()
    if (inMenu && problem) return null // the Notifications page explains it
    const busy = toggle.isPending ? (toggle.variables ? "Turning on..." : "Turning off...") : null
    return (
        <div className={inMenu ? "nt-push in-menu" : "pb-panel nt-push"}>
            <button
                type="button" role="switch" aria-checked={on} aria-label="Booking alerts in this browser"
                disabled={Boolean(problem) || loading || toggle.isPending}
                onClick={() => toggle.mutate(!on)}
            >
                <span>
                    <strong>{busy ?? "Booking alerts"}</strong>
                    {!inMenu && <small>{problem ?? (busy ? "The first time can take up to a minute. Keep this page open." : "Show new, cancelled and completed bookings on this device, even when the site is closed.")}</small>}
                </span>
                <i aria-hidden />
            </button>
            {!inMenu && on && (
                <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={test.isPending} onClick={() => test.mutate()}>
                    {test.isPending ? "Sending..." : "Send a test alert"}
                </button>
            )}
        </div>
    )
}
