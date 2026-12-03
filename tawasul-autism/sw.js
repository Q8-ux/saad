const CACHE = "tawasul-static-v5";
const ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.json",
  "icon.svg",
  "assets/photos/needs-v2.webp",
  "assets/photos/comfort-v2.webp",
  "assets/photos/feelings-v2.webp",
  "assets/photos/pain-people-v2.webp",
  "assets/photos/support-v2.webp",
  "assets/photos/core-v3.webp",
  "assets/photos/activities-v3.webp",
  "assets/audio/water.mp3",
  "assets/audio/food.mp3",
  "assets/audio/toilet.mp3",
  "assets/audio/sleep.mp3",
  "assets/audio/hug.mp3",
  "assets/audio/quiet.mp3",
  "assets/audio/happy.mp3",
  "assets/audio/sad.mp3",
  "assets/audio/angry.mp3",
  "assets/audio/afraid.mp3",
  "assets/audio/tired.mp3",
  "assets/audio/worried.mp3",
  "assets/audio/head.mp3",
  "assets/audio/stomach.mp3",
  "assets/audio/tooth.mp3",
  "assets/audio/mother.mp3",
  "assets/audio/father.mp3",
  "assets/audio/teacher.mp3",
  "assets/audio/help.mp3",
  "assets/audio/yes.mp3",
  "assets/audio/no.mp3",
  "assets/audio/stop.mp3",
  "assets/audio/more.mp3",
  "assets/audio/finished.mp3",
  "assets/audio/play.mp3",
  "assets/audio/outside.mp3",
  "assets/audio/school.mp3"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const request = event.request;
  const freshFirst = request.mode === "navigate" || ["script", "style", "document"].includes(request.destination);
  if (freshFirst) {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy));
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match("index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(request, copy));
    return response;
  })));
});

