// Service worker for the analog clock -- CODE VERSION 5
// Identical logic to v1, which worked. Only CACHE_NAME differs,
// so that this worker replaces whatever is currently installed.

var CACHE_NAME = "clock-v5";
var FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== CACHE_NAME) { return caches.delete(name); }
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Cache first: never hits the network once installed.
self.addEventListener("fetch", function (event) {
  event.respondWith(
    caches.match(event.request).then(function (hit) {
      return hit || fetch(event.request);
    })
  );
});
