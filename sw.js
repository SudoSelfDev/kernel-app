// Retires v1's offline worker, which ran at this same address (/kernel-app/sw.js).
// A browser that still has it installed fetches this file on its next update check,
// installs it, and this worker then deletes v1's caches, unregisters itself and
// reloads the open pages so they load the current app. The current app registers
// no worker, so nothing replaces it. Only v1's "kernel-shell-*" caches are deleted:
// the current app's own caches (e.g. kernel2-img) stay.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('kernel-shell-')) await caches.delete(k);
      await self.registration.unregister();
      for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
    })(),
  );
});
