import { api } from "./api"

/**
 * An admin can log in as a customer or employee, with everything that user can do.
 * The admin's own login is kept aside meanwhile. The server ends the switched
 * session after one hour, and logs the changes made in it.
 */
const ADMIN_KEY = "admin_session"

export const isSwitched = () => localStorage.getItem(ADMIN_KEY) !== null

export const clearSession = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("auth")
    localStorage.removeItem(ADMIN_KEY)
}

export const switchToUser = async (userId: string) => {
    const { data } = await api.post(`/switch-user/${encodeURIComponent(userId)}`)
    const admin = { token: localStorage.getItem("token"), auth: localStorage.getItem("auth") }
    localStorage.setItem(ADMIN_KEY, JSON.stringify(admin))
    localStorage.setItem("token", data.token)
    localStorage.setItem("auth", JSON.stringify({ userId: data.userId }))
    sessionStorage.removeItem("dm_preview_role") // so the admin does not come back to a preview view
    // Full reload, so nothing cached for the admin stays on screen.
    window.location.assign("/dashboard")
}

export const switchBack = () => {
    const saved = localStorage.getItem(ADMIN_KEY)
    clearSession()
    if (saved) {
        const admin = JSON.parse(saved)
        localStorage.setItem("token", admin.token)
        localStorage.setItem("auth", admin.auth)
    }
    window.location.assign("/all-users")
}

const PAGE_KEY = "after_login"

/** Keeps a booking or service opened without a login, for example from an alert, so signing in leads back to it. */
export const rememberPage = (path = window.location.pathname) => {
    if (/^\/(booking|book-service)\/\d+$/.test(path)) sessionStorage.setItem(PAGE_KEY, path)
}

export const pageAfterLogin = () => {
    const page = sessionStorage.getItem(PAGE_KEY)
    sessionStorage.removeItem(PAGE_KEY)
    return page ?? "/dashboard"
}
