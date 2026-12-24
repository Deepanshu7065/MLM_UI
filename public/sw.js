/* Shows booking alerts for admins. It does not cache anything. */
self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()))

self.addEventListener("push", (event) => {
    let data = {}
    try {
        data = event.data?.json() ?? {}
    } catch {
        // Browsers need a notification for every push, so show the plain one below.
    }
    event.waitUntil(
        self.registration.showNotification(data.title || "Booking update", {
            body: data.body || "Open the admin panel for details.",
            icon: "/assets/push-icon-192.png",
            tag: data.tag,
            data: { url: data.url || "/notifications" },
        }),
    )
})

self.addEventListener("notificationclick", (event) => {
    event.notification.close()
    const target = new URL(event.notification.data?.url || "/notifications", self.location.origin)
    if (target.origin !== self.location.origin) return
    event.waitUntil(
        (async () => {
            const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
            const tab = tabs.find((t) => t.url === target.href) ?? tabs[0]
            if (!tab) return self.clients.openWindow(target.href)
            await tab.focus()
            if (tab.url === target.href) return
            // navigate() fails for a tab this worker does not control yet
            return tab.navigate(target.href).catch(() => self.clients.openWindow(target.href))
        })(),
    )
})
