const version = "medtest-8";
const assets = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "192.png",
  "512.png",
  "manifest.webmanifest",
  "example.txt",
  "example.docx",
  "vendor/fflate.js",
  "docx.js",
];

async function refreshAssets() {
  const cache = await caches.open(version);
  // addAll commits the batch only when all downloads succeed.
  await cache.addAll(assets.map(path => new Request(path, { cache: "reload" })));
}
self.oninstall = event => event.waitUntil(refreshAssets());
self.onmessage = event => {
  if (event.data === "activate") event.waitUntil(self.skipWaiting());
  if (event.data === "refresh") {
    const port = event.ports[0];
    event.waitUntil(refreshAssets().then(
      () => port.postMessage(true),
      () => port.postMessage(false),
    ));
  }
};
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  if (e.request.method === "GET")
    e.respondWith(
      caches
        .open(version)
        .then(
          async (c) =>
            (await c.match(e.request.mode === "navigate" ? "./" : e.request)) ||
            fetch(e.request),
        ),
    );
};
