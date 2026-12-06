// Free hosts put the backend to sleep when nobody uses it. Calling /api/health as soon as the
// site opens starts waking it up while the visitor is still looking at the login page.
export function wakeUpBackend() {
    const ping = () => fetch("/api/health", { cache: "no-store" }).catch(() => {});
    ping();
    // Wake it again whenever the visitor comes back to the tab after a while.
    let last = Date.now();
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && Date.now() - last > 5 * 60 * 1000) {
            ping();
        }
        last = Date.now();
    });
}