import { api } from "./api"

/** "ios": an iPhone or iPad can only do this from the Home Screen app. */
export type PushSupport = "yes" | "no" | "ios"

export const pushSupport = (): PushSupport => {
    if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "yes"
    return /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : "no"
}

const OFF_KEY = "push_off"

/** Alerts are on for admins unless they turned them off in this browser. */
export const turnedOff = () => localStorage.getItem(OFF_KEY) !== null
export const setTurnedOff = (off: boolean) => (off ? localStorage.setItem(OFF_KEY, "1") : localStorage.removeItem(OFF_KEY))

const currentSubscription = async () => {
    if (pushSupport() !== "yes") return null
    const registration = await navigator.serviceWorker.getRegistration("/")
    return (await registration?.pushManager.getSubscription()) ?? null
}

const serverKey = async () => {
    const { publicKey } = (await api.get("/notifications/vapid-public-key")).data as { publicKey: string | null }
    if (!publicKey) return null
    const raw = atob(publicKey.replace(/-/g, "+").replace(/_/g, "/"))
    return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

const sameKey = (sub: PushSubscription, key: Uint8Array) => {
    const used = sub.options.applicationServerKey
    return Boolean(used) && new Uint8Array(used!).join() === key.join()
}

const save = (sub: PushSubscription) => api.post("/notifications/subscribe", { subscription: sub.toJSON() })

/** What the switch shows. Also saves this browser again, in case the server lost it or another admin had it. */
export const readPushState = async (): Promise<{ ready: boolean; on: boolean }> => {
    const key = await serverKey()
    if (!key) return { ready: false, on: false }
    const sub = await currentSubscription()
    if (!sub || Notification.permission !== "granted" || !sameKey(sub, key)) return { ready: true, on: false }
    await save(sub)
    return { ready: true, on: true }
}

/** Returns false when the person did not allow notifications. */
export const turnPushOn = async () => {
    // Ask first: Safari only allows the question directly after the click.
    if ((await Notification.requestPermission()) !== "granted") return false
    const key = await serverKey()
    if (!key) throw new Error("Alerts are not set up on the server yet.")
    await navigator.serviceWorker.register("/sw.js")
    const registration = await navigator.serviceWorker.ready
    let sub = await registration.pushManager.getSubscription()
    if (sub && !sameKey(sub, key)) {
        await sub.unsubscribe()
        sub = null
    }
    sub ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
    await save(sub)
    return true
}

export const turnPushOff = async () => {
    // Read now, because a logout clears it while this is still working.
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` }
    const sub = await currentSubscription()
    if (!sub) return
    // This browser stops first, so it is off even if the server cannot be reached.
    const { endpoint } = sub
    await sub.unsubscribe()
    await api.post("/notifications/unsubscribe", { endpoint }, { headers })
}

export const sendTestPush = async () => {
    const sub = await currentSubscription()
    await api.post("/notifications/test", { endpoint: sub?.endpoint })
}
