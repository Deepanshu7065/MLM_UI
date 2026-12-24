import { api } from "./api"

/** "ios": an iPhone or iPad can only do this from the Home Screen app. */
export type PushSupport = "yes" | "no" | "ios"

export const pushSupport = (): PushSupport => {
    if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "yes"
    return /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : "no"
}

const OFF_KEY = "push_off"
const ON_KEY = "push_on" // on when last checked, so the switch is right before the server answers

/** Alerts are on for admins unless they turned them off in this browser. */
export const turnedOff = () => localStorage.getItem(OFF_KEY) !== null
export const setTurnedOff = (off: boolean) => (off ? localStorage.setItem(OFF_KEY, "1") : localStorage.removeItem(OFF_KEY))

/** What is known without asking the server. */
export const lastPushState = () => {
    if (turnedOff()) return { ready: true, on: false }
    if (localStorage.getItem(ON_KEY) && Notification.permission === "granted") return { ready: true, on: true }
    return undefined
}

const currentSubscription = async () => {
    if (pushSupport() !== "yes") return null
    const registration = await navigator.serviceWorker.getRegistration("/")
    return (await registration?.pushManager.getSubscription()) ?? null
}

let knownKey: Uint8Array<ArrayBuffer> | null = null

const serverKey = async () => {
    if (knownKey) return knownKey
    const { publicKey } = (await api.get("/notifications/vapid-public-key")).data as { publicKey: string | null }
    if (!publicKey) return null
    const raw = atob(publicKey.replace(/-/g, "+").replace(/_/g, "/"))
    return (knownKey = Uint8Array.from(raw, (c) => c.charCodeAt(0)))
}

const sameKey = (sub: PushSubscription, key: Uint8Array) => {
    const used = sub.options.applicationServerKey
    return Boolean(used) && new Uint8Array(used!).join() === key.join()
}

const save = async (sub: PushSubscription) => {
    await api.post("/notifications/subscribe", { subscription: sub.toJSON() })
    localStorage.setItem(ON_KEY, "1")
}

/** What the switch shows. Also saves this browser again, in case the server lost it or another admin had it. */
export const readPushState = async (): Promise<{ ready: boolean; on: boolean }> => {
    const key = await serverKey()
    if (!key) return { ready: false, on: false }
    // Ready before the first click, so turning on has less to wait for.
    navigator.serviceWorker.register("/sw.js").catch(() => {})
    const sub = await currentSubscription()
    if (!sub || turnedOff() || Notification.permission !== "granted" || !sameKey(sub, key)) {
        localStorage.removeItem(ON_KEY)
        return { ready: true, on: false }
    }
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

/** The server stops sending. The browser stays registered, so turning on again is quick. */
export const turnPushOff = async () => {
    localStorage.removeItem(ON_KEY)
    const sub = await currentSubscription()
    if (sub) await api.post("/notifications/unsubscribe", { endpoint: sub.endpoint })
}

/** For logout: removes this browser completely. */
export const removePush = async () => {
    localStorage.removeItem(ON_KEY)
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
