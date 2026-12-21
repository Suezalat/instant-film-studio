// Compiled into Beta only. The UI is in-app; no push permission or background tracking.
function initAppShell(){
 initReleaseSources85();
 const status=$('#appState'),install=$('#appInstall'),help=$('#appHelp'),update=$('#appUpdate'),activate=$('#appActivate');
 const pwa=document.documentElement.dataset.pwa==='yes';
 const release=$('meta[name="ifs-release"]').content;
 let registration=null,installPrompt=null,checking=false,reloadReady=false,applying=false,lastCheck=-Infinity;
 const watched=new WeakSet();
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const banner=document.createElement('aside');banner.id='betaUpdateNotice';banner.hidden=true;banner.setAttribute('aria-label','Beta 更新');
 const note=document.createElement('span');note.setAttribute('role','status');
 const apply=document.createElement('button');apply.type='button';apply.textContent='应用更新';
 const later=document.createElement('button');later.type='button';later.textContent='稍后';
 banner.append(note,apply,later);document.body.append(banner);
 let deferred=null,lastTarget=null;
 const target=()=>registration?.waiting|| (reloadReady?navigator.serviceWorker?.controller:null);
 function render(){
  const ready=target();if(ready!==lastTarget){deferred=null;lastTarget=ready;}
  activate.hidden=!ready;banner.hidden=!ready||deferred===ready;
  activate.textContent=ready?'应用 Beta 更新':'应用新版';
  const words=ready?'拾光印社 Beta 有新版本':'';if(note.textContent!==words)note.textContent=words;
  apply.disabled=applying;
 }
 const updateStatus=()=>{const label=standalone()?'主屏幕应用':'浏览器';
  status.textContent=!pwa?'单文件 HTML · 本地编辑':`${label} · ${navigator.onLine?'联网':'离线'} · ${navigator.serviceWorker?.controller?'离线缓存已就绪':'尚未确认离线缓存'}`;};
 install.onclick=async()=>{if(installPrompt){const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice;}catch{}install.textContent='安装说明';updateStatus();}else help.hidden=!help.hidden;};
 window.addEventListener('beforeinstallprompt',e=>{if(!pwa)return;e.preventDefault();installPrompt=e;install.textContent='安装应用';});
 window.addEventListener('appinstalled',()=>{installPrompt=null;install.textContent='安装说明';updateStatus();});
 window.addEventListener('offline',updateStatus);updateStatus();
 if(!pwa)return;
 if(!window.isSecureContext||!('serviceWorker' in navigator)){status.textContent='当前环境无法启用离线缓存，请使用 HTTPS';return;}
 const sw=navigator.serviceWorker;
 function check(manual=false){
  if(!registration||checking||(!manual&&(document.hidden||!navigator.onLine||performance.now()-lastCheck<30000)))return;
  checking=true;lastCheck=performance.now();
  return registration.update().then(()=>{render();if(manual)status.textContent=target()?'Beta 新版已准备，保存草稿后可应用。':'已检查；有 Beta 新版时会自动提示。';})
  .catch(()=>{if(manual)status.textContent='检查更新失败，请联网后重试。';}).finally(()=>{checking=false;});
 }
 function watchWorker(worker){
  if(!worker||watched.has(worker))return;watched.add(worker);
  worker.addEventListener('statechange',()=>{render();updateStatus();if(worker.state==='redundant'&&!sw.controller)status.textContent='离线缓存安装未完成，请重新联网打开。';});
 }
 function inspectController(){
  const controller=sw.controller;if(!controller||typeof MessageChannel!=='function')return;
  const channel=new MessageChannel(),timeout=setTimeout(()=>channel.port1.close(),1500);
  channel.port1.onmessage=event=>{clearTimeout(timeout);channel.port1.close();if(sw.controller!==controller)return;
   if(/^v\d+\.\d+\.\d+-beta\.\d+$/.test(event.data?.version||'')){
    reloadReady=event.data.version!==release;render();
   }
  };
  try{controller.postMessage({type:'BETA_RELEASE'},[channel.port2]);}
  catch{clearTimeout(timeout);channel.port1.close();}
 }
 function applyUpdate(){
  if(!target()||applying||archiveBusy())return;
  if(records.some(r=>r.file)&&!confirm('应用 Beta 新版会重新加载。未保存的编辑将丢失，请先在「更多 → 本机草稿」保存草稿或备份到文件。确认继续？'))return;
  if(!registration?.waiting){location.reload();return;}
  applying=true;render();
  try{registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});}catch{applying=false;render();return;}
  setTimeout(()=>{if(applying){applying=false;render();status.textContent='尚未切换到 Beta 新版，请稍后重试。';}},10000);
 }
 apply.onclick=applyUpdate;activate.onclick=applyUpdate;later.onclick=()=>{deferred=target();render();};
 sw.addEventListener('controllerchange',()=>{updateStatus();if(applying){location.reload();return;}inspectController();render();});
 // Let the first navigation populate the HTTP cache before installing
 // the offline shell. Existing installations still check immediately.
 const boot=sw.controller?Promise.resolve():new Promise(resolve=>{
  if(document.readyState==='complete')resolve();
  else window.addEventListener('load',()=>resolve(),{once:true});
  setTimeout(resolve,3500);
 });
 boot.then(()=>sw.register('./sw.js',{scope:'./',updateViaCache:'none'})).then(reg=>{
  registration=reg;update.hidden=false;watchWorker(reg.installing);reg.addEventListener('updatefound',()=>watchWorker(reg.installing));
  inspectController();render();updateStatus();check();
 }).catch(()=>{status.textContent='Beta 离线缓存初始化失败，仍可在线使用。';});
 update.onclick=()=>check(true);
 window.addEventListener('online',()=>{updateStatus();check();});
 window.addEventListener('pageshow',()=>{inspectController();check();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){inspectController();check();}});
 setInterval(()=>check(),5*60*1000);
}
