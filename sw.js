const CACHE='hsci-lab-v1';
const ASSETS=[
  './','./index.html','./manifest.webmanifest','./icon.svg',
  './lab-system/物理.html','./lab-system/化学.html','./lab-system/数学.html','./lab-system/生物.html'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.startsWith('hsci-lab-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  e.respondWith(
    caches.match(req).then(hit=>{
      if(hit)return hit;
      return fetch(req).then(resp=>{
        if(resp&&resp.ok){const cp=resp.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{});}
        return resp;
      }).catch(()=>caches.match('./index.html'));
    })
  );
});
