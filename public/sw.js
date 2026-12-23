// Service worker mínimo: permite instalar la app y mostrar notificaciones en
// móviles (Chrome Android solo notifica desde un service worker).
// No guarda nada en caché, así que cada deploy se ve al instante.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// Al tocar una notificación, enfoca la app (o la abre si estaba cerrada)
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url.startsWith(self.registration.scope));
      return open ? open.focus() : self.clients.openWindow(self.registration.scope);
    }),
  );
});
