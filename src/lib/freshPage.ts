/**
 * Phones keep a page open for days, or reopen a stored copy. After a deploy such an old page asks for
 * files that no longer exist, or does not know a new link. Loading the page again fixes both.
 */
const KEY = "page_reloaded_at"

const reloadOnce = () => {
    // Offline a reload only shows the browser's error, and a second one so soon would not help.
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(KEY)) < 20_000) return
    sessionStorage.setItem(KEY, String(Date.now()))
    window.location.reload()
}

/** Reloads when a part of the site cannot be loaded. */
export const reloadOnMissingFiles = () => window.addEventListener("vite:preloadError", reloadOnce)

/** Reloads only when the server has a newer version than this page. */
export const reloadIfOld = async () => {
    const running = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]')?.getAttribute("src")
    if (!running) return
    try {
        const res = await fetch("/", { cache: "no-store" })
        if (res.ok && !(await res.text()).includes(running)) reloadOnce()
    } catch {
        // No connection: the message on the page stays.
    }
}
