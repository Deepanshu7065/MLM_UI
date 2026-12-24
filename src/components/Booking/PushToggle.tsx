import { usePush } from "@/hooks/push"
import "./booking.css"

/** On/off switch for booking alerts in this browser. In a menu it is one row, on the page it also has the test button. */
export function PushToggle({ inMenu = false }: { inMenu?: boolean }) {
    const { on, loading, saving, problem, toggle, test } = usePush()
    if (inMenu && problem) return null // the Notifications page explains it
    return (
        <div className={inMenu ? "nt-push in-menu" : "pb-panel nt-push"}>
            <button
                type="button" role="switch" aria-checked={on} aria-label="Booking alerts in this browser"
                disabled={Boolean(problem) || loading}
                onClick={() => toggle.mutate(!on)}
            >
                <span>
                    <strong>Booking alerts</strong>
                    {!inMenu && <small className={problem || loading || saving ? "" : "nt-note"}>{problem ?? (loading ? "Checking..." : on && saving ? "Setting up this browser. The first time can take up to a minute, keep this page open." : "Show new, cancelled and completed bookings on this device, even when the site is closed.")}</small>}
                </span>
                <i aria-hidden />
            </button>
            {!inMenu && on && !saving && (
                <button type="button" className="pb-btn pb-btn-line pb-btn-sm" disabled={test.isPending} onClick={() => test.mutate()}>
                    {test.isPending ? "Sending..." : "Send a test alert"}
                </button>
            )}
        </div>
    )
}
