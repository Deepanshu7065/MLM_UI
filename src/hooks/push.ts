import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useStore } from "@tanstack/react-store"
import { toast } from "sonner"
import { pushSupport, readPushState, sendTestPush, setTurnedOff, turnedOff, turnPushOff, turnPushOn } from "@/lib/push"
import { userStore } from "@/store/user.store"
import { bookingMode } from "./booking"

const KEY = ["push"]
const reason = (err: any, fallback: string) => err?.response?.data?.message || err?.message || fallback

/** Booking alerts of this browser, for admins. */
export const usePush = () => {
    const queryClient = useQueryClient()
    const isAdmin = useStore(userStore, (s) => s.user?.role === "admin")
    const support = pushSupport()
    const state = useQuery({
        queryKey: KEY,
        queryFn: readPushState,
        enabled: isAdmin && bookingMode !== "off" && support === "yes",
        staleTime: Infinity,
        retry: false,
    })
    const blocked = support === "yes" && Notification.permission === "denied"

    const toggle = useMutation({
        mutationFn: async (on: boolean) => {
            setTurnedOff(!on)
            if (on) return turnPushOn()
            await turnPushOff()
            return true
        },
        onSuccess: (done, on) => {
            if (!done) toast.error("Allow notifications for this site in your browser to get alerts.")
            else toast.success(on ? "Booking alerts are on in this browser" : "Booking alerts are off in this browser")
        },
        onError: (err) => toast.error(reason(err, "Could not change alerts. Please try again.")),
        onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
    const test = useMutation({
        mutationFn: sendTestPush,
        onSuccess: () => toast.success("Test alert sent"),
        onError: (err) => toast.error(reason(err, "Could not send the test. Please try again.")),
    })

    const problem =
        support === "ios" ? "On iPhone, first add this site to your Home Screen from the Share menu, then open it from there."
        : support === "no" ? "This browser cannot show alerts. Use a current Chrome, Edge, Firefox or Safari on the https site."
        : blocked ? "Notifications are blocked for this site. Allow them in the browser's site settings."
        : (state.error as any)?.response?.status === 404 ? "The server does not have this yet. Alerts work after its new version is deployed."
        : state.isError ? "Alerts could not be checked. Reload the page."
        : state.data && !state.data.ready ? "Alerts are not set up on the server yet."
        : null

    return { ready: Boolean(state.data?.ready), on: Boolean(state.data?.on) && !blocked, loading: state.isLoading, problem, toggle, test }
}

let asked = false // once per page load

/** Turns alerts on by default for admins. Browsers want a click before they show their "Allow" question. */
export const usePushByDefault = () => {
    const { ready, on, problem, toggle } = usePush()
    const { mutate } = toggle
    useEffect(() => {
        if (asked || !ready || on || problem || turnedOff()) return
        const start = (event?: MouseEvent) => {
            if (event?.target instanceof Element && event.target.closest(".nt-push")) return // the switch does it itself
            document.removeEventListener("click", start)
            asked = true
            mutate(true)
        }
        if (Notification.permission === "granted") start()
        else document.addEventListener("click", start)
        return () => document.removeEventListener("click", start)
    }, [ready, on, problem, mutate])
}
