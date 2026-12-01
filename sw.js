// Score Keeper offline cache. Bump VERSION when any file changes.
var VERSION = "sk-v3.2";
var FILES = ["./", "index.html", "manifest.webmanifest"];  // icons are cached when first loaded
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
// Network first (so updates arrive), cache as fallback (so it works offline).
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(function(res){
    var copy = res.clone(); caches.open(VERSION).then(function(c){ c.put(e.request, copy); });
    return res;
  }).catch(function(){ return caches.match(e.request, {ignoreSearch: true}).then(function(r){ return r || caches.match("index.html"); }); }));
});
