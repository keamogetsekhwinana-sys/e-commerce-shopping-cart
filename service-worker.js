
// Define the cache name and version for the shopping cart application.
const CACHE_NAME = "shopping-cart-cache-v2";

// List the main application files that should be available offline.
const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js"
];

// Install the service worker and cache the application resources.
self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
});

// Intercept GET requests to retrieve resources from the cache or network.
self.addEventListener("fetch", function(event) {
    if (event.request.method === "GET") {
        event.respondWith(
            caches.match(event.request).then(function(response) {

                // Return the cached resource when it is available.
                if (response) {
                    return response;
                }

                // Fetch the requested resource when it is not cached.
                return fetch(event.request).then(function(networkResponse) {

                    // Cache a copy of the network response for future use.
                    if (networkResponse.ok) {
                        return caches.open(CACHE_NAME).then(function(cache) {
                            cache.put(event.request, networkResponse.clone());
                            return networkResponse;
                        });
                    }

                    return networkResponse;
                });
            })
        );
    }
});
