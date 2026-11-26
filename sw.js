// Service worker for the analog clock -- CODE VERSION 3
// v2: never lets a failed network request surface to the browser.
// v3: cache name bumped so this worker replaces v2 and re-caches
//     the new index.html. manifest.json no longer needed.

var CACHE_NAME = "clock-v3";
var FILES = [
  "./",
  "./index.html",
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

self.addEventListener("fetch", function (event) {
  var req = event.request;

  // Only GETs are ours to answer.
  if (req.method !== "GET") { return; }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) { return hit; }

      // Not cached. Try the network, but never let a failure escape:
      // an unhandled network error is what pops the airplane-mode alert.
      return fetch(req).catch(function () {
        if (req.mode === "navigate") {
          return caches.match("./index.html");
        }
        // Anything incidental (favicon and friends): answer with silence.
        return new Response("", { status: 204, statusText: "offline" });
      });
    })
  );
});
