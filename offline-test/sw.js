// Isolated V100-RC10-L cache; does not delete formal release caches.
const PREFIX='ifs-offline-test:'+self.registration.scope+':';
const CACHE=PREFIX+'v100-rc10-l.0.10';
const ROOT=new URL('./',self.registration.scope).href;
const ASSETS=['index.html','manifest.webmanifest','../icon-180.png','../icon-192.png','../icon-512.png','../icon-maskable.png'].map(p=>new URL(p,ROOT).href);
const INDEX=ASSETS[0];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
  const html=await (await cache.match(INDEX)).text(),release=CACHE.slice(PREFIX.length);
  if(!html.includes(`<meta name="ifs-release" content="${release}"`)||!html.includes('function buildCornerOnlyCutGuides(')){
   throw Error('Application shell version mismatch');
  }
 }catch(e){
  await caches.delete(CACHE);
  throw e;
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==new URL(ROOT).origin)return;if(u.searchParams.has('ifs-net-test'))return;const canonical=u.origin+u.pathname;if(req.mode==='navigate'&&(canonical===ROOT||canonical===INDEX)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(INDEX)||fetch(req);})());return;}if(ASSETS.includes(canonical)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(canonical)||fetch(req);})());}});
