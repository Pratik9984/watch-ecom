// Empty Firebase Service Worker to suppress GET /firebase-messaging-sw.js 404 console spam.
// If you configure push notifications in the future, you can initialize messaging scripts here.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", () => {
  // Clear any old caches
});
