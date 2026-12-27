const CACHE="engazny-pwa-v3";
const CORE=["./","./index.html","./manifest.webmanifest","./icon.svg",
"./graph-1.js","./graph-2.js","./graph-3.js","./graph-4.js","./graph-5.js","./graph-6.js","./graph-7.js",
"https://unpkg.com/leaflet@1.9.4/dist/leaflet.css","https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  const isTile=/tile|basemaps|arcgisonline/.test(url.hostname+url.pathname);
  if(isTile){ // map tiles: network first, fall back to whatever was seen before
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok||r.type==="opaque"){const c=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,c));} return r;
  })));
});
