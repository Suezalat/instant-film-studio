// Beta-only PWA: validate a complete new shell and wait for explicit application.
const RELEASE='v100.0.11-beta.15';
const PREFIX='ifs-beta-shell:'+self.registration.scope+':';
const CACHE=PREFIX+RELEASE;
const ROOT=new URL('./',self.registration.scope).href;
const url=p=>new URL(p,ROOT).href;
const INDEX=url('index.html'),MANIFEST=url('manifest.webmanifest'),FEEDBACK=url('feedback.html');
const ASSETS=[INDEX,MANIFEST,url('icon-180.png'),url('icon-192.png'),url('icon-512.png'),url('icon-maskable.png'),FEEDBACK];
const CAMERA=['turn0','turn4','turn8','turn12','turn16','turn20','turn24','front','press33','press51'].map(key=>url('camera-v3/'+key+'.webp'));
const FRAMES=["wish","wish-red","cheer","cheer-red","ride","click"].map(key=>url('frames-2027/'+key+'.webp'));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  await cache.addAll(ASSETS.map(asset=>new Request(asset,{cache:'reload'})));
  const html=await (await cache.match(INDEX)).text(),manifest=await (await cache.match(MANIFEST)).json();
  if(!html.includes(`<meta name="ifs-release" content="${RELEASE}"`)||!html.includes('function buildCornerOnlyCutGuides(')||
   manifest.version!==RELEASE.slice(1)||manifest.id!=='./'||manifest.scope!=='./'||manifest.start_url!=='./')throw Error('Beta shell version mismatch');
 }catch(e){await caches.delete(CACHE);throw e;}
 // Decorative assets never prevent offline access to the editor.
 // Camera paths are versioned. Reuse loaded sheets without a second download.
 // A future change of artwork must use a new camera directory.
 await Promise.all([...CAMERA,...FRAMES].map(async asset=>{
  try{
   const res=await fetch(asset,{cache:'force-cache',credentials:'include'});
   if(res.ok&&res.headers.get('content-type')?.startsWith('image/webp'))await cache.put(asset,res);
  }catch{}
 }));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
 if(event.data?.type==='BETA_RELEASE')event.ports?.[0]?.postMessage({version:RELEASE});
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const u=new URL(req.url);if(u.origin!==new URL(ROOT).origin||u.searchParams.has('ifs-net-test'))return;
 const canonical=u.origin+u.pathname;
 if(req.mode==='navigate'&&(canonical===ROOT||canonical===INDEX)){
  event.respondWith((async()=>await (await caches.open(CACHE)).match(INDEX)||fetch(req))());return;
 }
 if(req.mode==='navigate'&&canonical===FEEDBACK){
  event.respondWith((async()=>{try{return await fetch(req,{cache:'no-store'});}catch{return await (await caches.open(CACHE)).match(FEEDBACK)||Response.error();}})());return;
 }
 if(FRAMES.includes(canonical)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE),hit=await cache.match(canonical);
   if(hit)return hit;
   const res=await fetch(req);
   if(res.ok&&res.headers.get('content-type')?.startsWith('image/webp')){
    try{await cache.put(canonical,res.clone());}catch{}
   }
   return res;
  })());return;
 }
 if(ASSETS.includes(canonical)||CAMERA.includes(canonical))event.respondWith((async()=>await (await caches.open(CACHE)).match(canonical)||fetch(req))());
});
