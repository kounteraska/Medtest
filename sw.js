const version = "medtest-7";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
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
        ]),
      ),
  );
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
