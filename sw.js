const name = "sahin4-" + self.registration.scope + "-r1";
const files = [
  "./",
  "./index.html",
  "main.js",
  "models.glb",
  "m0.webp",
  "m1.webp",
  "m2.webp",
  "m3.webp",
  "f0.webp",
  "f1.webp",
  "f2.webp",
  "f3.webp",
  "g0.webp",
  "g1.webp",
  "g2.webp",
  "g3.webp",
  "v0.webp",
  "v1.webp",
  "v2.webp",
  "v3.webp",
  "icon.png",
  "small.png",
  "manifest.webmanifest",
  "0.webp",
  "1.webp",
  "2.webp",
  "3.webp",
  "a0.webp",
  "a1.webp",
  "a2.webp",
  "a3.webp",
  "sky.webp",
  "cover.webp",
  "map0.jpg",
  "map1.jpg",
  "map2.jpg",
  "map3.jpg",
  "map4.jpg",
  "map5.jpg",
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(name)
        .then((c) => c.match(e.request))
        .then((r) => r || fetch(e.request)),
    );
};
