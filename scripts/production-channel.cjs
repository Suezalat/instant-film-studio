'use strict';
const fs=require('node:fs'),path=require('node:path');
const marker='<meta data-ifs-production-hold="1" http-equiv="refresh" content="0; url=./beta/">';
function mode(root){
 const f=path.join(root,'production-channel.json');
 if(!fs.existsSync(f))return 'formal';
 const data=JSON.parse(fs.readFileSync(f,'utf8'));
 if(data?.mode!=='formal'&&data?.mode!=='beta')throw Error('Unknown public channel mode');
 return data.mode;
}
function holdHTML(html){
 const open=html.indexOf('<head>\n');
 if(open<0||open>512||html.includes(marker))throw Error('Unexpected release head');
 return html.replace('<head>\n','<head>\n'+marker+'\n');
}
function removeHold(html){return html.replace(marker+'\n','');}
function holdWorker(){
 return `// Temporary formal-channel redirect. Retain production caches and all user storage.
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
`;
}
module.exports={mode,holdHTML,removeHold,holdWorker};
