// Temporary formal-channel redirect. Retain production caches and all user storage.
const ROOT=new URL('./',self.registration.scope);
const INDEX=new URL('index.html',ROOT);
const BETA=new URL('beta/',ROOT);
const CONFIG=new URL('production-channel.json',ROOT);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||request.mode!=='navigate'||url.origin!==ROOT.origin||
    (url.pathname!==ROOT.pathname&&url.pathname!==INDEX.pathname))return;
 event.respondWith((async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1800);
  try{
   const status=await fetch(CONFIG.href,{cache:'no-store',redirect:'error',signal:controller.signal});
   if(status.ok&&(await status.json()).mode==='formal')return await fetch(request,{cache:'no-store',signal:controller.signal});
  }catch{}finally{clearTimeout(timer);}
  return Response.redirect(BETA.href,302);
 })());
});
