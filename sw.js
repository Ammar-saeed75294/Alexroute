const CACHE="engazny-pwa-v11";
const CORE=["./","./index.html","./manifest.webmanifest","./icon.svg",
"./leaflet.css","./leaflet.js","./leaflet-rotate.js","./maplibre-gl.css","./maplibre-gl.js","./pako_inflate.min.js",
"./graph-1.js","./graph-2.js","./graph-3.js","./graph-4.js","./graph-5.js","./graph-6.js","./graph-7.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  const isTile=/tile|basemaps|arcgisonline/.test(url.hostname+url.pathname);
  if(isTile){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));
    return;
  }
  if(e.request.mode==="navigate"){ // always fresh index when online, cache fallback offline
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cache=>cache.put("./index.html",c));return r;}).catch(()=>caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok||r.type==="opaque"){const c=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,c));} return r;
  })));
});
