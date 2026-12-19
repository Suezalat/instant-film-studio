// Production cache. Keep installed app data and all other scopes.
const PREFIX='ifs-beta-shell:'+self.registration.scope+':';
const CACHE=PREFIX+'v100.0.11-beta.1';
const ROOT=new URL('./',self.registration.scope).href;
const ASSETS=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable.png','feedback.html'].map(p=>new URL(p,ROOT).href);
const INDEX=ASSETS[0];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
  const html=await (await cache.match(INDEX)).text(),release=CACHE.slice(PREFIX.length);
  if(!html.includes(`<meta name="ifs-release" content="${release}"`)||!html.includes('function buildCornerOnlyCutGuides(')){
   throw Error('Application shell version mismatch');
  }
  // Recover clients still running the previous paused Beta worker.
  await self.skipWaiting();
 }catch(e){
  await caches.delete(CACHE);
  throw e;
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==new URL(ROOT).origin)return;if(u.searchParams.has('ifs-net-test'))return;const canonical=u.origin+u.pathname;if(req.mode==='navigate'&&(canonical===ROOT||canonical===INDEX)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(INDEX)||fetch(req);})());return;}if(req.mode==='navigate'&&canonical===new URL('./feedback.html',ROOT).href){event.respondWith((async()=>{try{return await fetch(req,{cache:'no-store'});}catch(_){return (await caches.open(CACHE)).match(canonical);}})());return;}if(ASSETS.includes(canonical)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(canonical)||fetch(req);})());}});
