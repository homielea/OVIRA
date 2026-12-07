// Kill-switch service worker. Deploy this file as public/sw.js only to remove
// the Ovira service worker from users' browsers. It deletes every cache and
// unregisters itself; the next page load comes straight from the network.
// It does not reload open pages, because src/main.tsx registers /sw.js on
// every load and a reload here would loop.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
  );
});
