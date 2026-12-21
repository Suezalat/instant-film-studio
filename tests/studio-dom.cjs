// Offline DOM fixture. No browser, storage, network, native layout or print driver.
// npm install --no-save --package-lock=false linkedom@0.18.15 @napi-rs/canvas@0.1.100
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {Image,createCanvas,Path2D,DOMMatrix}=require('@napi-rs/canvas');
const {parseHTML,HTMLElement,HTMLSelectElement,HTMLInputElement,HTMLCanvasElement}=require('linkedom');
const surfaces=new WeakMap();
Object.defineProperty(HTMLElement.prototype,"htmlFor",{get(){return this.getAttribute("for")},set(v){this.setAttribute("for",v)}});
function canvas(node){
  if(!surfaces.has(node))surfaces.set(node,createCanvas(node.width||300,node.height||150));
  const c=surfaces.get(node);
  if(c.width!==node.width)c.width=node.width;
  if(c.height!==node.height)c.height=node.height;
  return c;
}
const proto=HTMLCanvasElement.prototype;
// A real canvas resizes even when the context was obtained before setting the size.
for(const key of ['width','height']){
  const descriptor=Object.getOwnPropertyDescriptor(proto,key);
  Object.defineProperty(proto,key,{...descriptor,set(n){
    descriptor.set.call(this,n);
    if(surfaces.has(this))surfaces.get(this)[key]=this[key];
  }});
}
proto.getContext=function(type,opts){
  const g=canvas(this).getContext(type,opts);
  if(!g._draw){g._draw=g.drawImage;g.drawImage=function(img,...rest){return this._draw(img instanceof HTMLCanvasElement?canvas(img):img,...rest);};}
  if(!g._pattern){
    g._pattern=g.createPattern;
    g.createPattern=function(img,repeat){return this._pattern(img instanceof HTMLCanvasElement?canvas(img):img,repeat);};
  }
  return g;
};
proto.toBlob=function(...args){return canvas(this).toBlob(...args);};
proto.toDataURL=function(...args){return canvas(this).toDataURL(...args);};
const select=HTMLSelectElement.prototype;
select.add=function(o){this.append(o);};
Object.defineProperties(select,{
  selectedOptions:{get(){return [...this.options].filter(x=>x.selected);}},
  selectedIndex:{get(){return [...this.options].findIndex(o=>o.selected);},set(i){this.value=this.options[i]?.value;}},
  value:{get(){const o=this.selectedOptions[0]||this.options[0];return o?(o.getAttribute('value')??o.textContent):'';},
    set(v){for(const o of this.options)o.toggleAttribute('selected',(o.getAttribute('value')??o.textContent)===String(v));}}
});
for(const [p,name] of [[HTMLInputElement.prototype,'checked'],[HTMLElement.prototype,'open']]){
  Object.defineProperty(p,name,{get(){return this.hasAttribute(name);},set(value){this.toggleAttribute(name,!!value);}});
}
HTMLElement.prototype.scrollIntoView=HTMLElement.prototype.scrollTo=()=>{};
function studio(file='offline-test/index.html',width=390,height=844,{startupDraft,storageEntries=[]}={}){
  if(process.env.IFS_TEST_PRODUCTION==='1'&&file==='offline-test/index.html')file='index.html';
  const html=fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
  const {window,document}=parseHTML(html);
  const input=document.querySelector('#batchInput'),listen=input.addEventListener.bind(input);
  input.addEventListener=(type,fn,...args)=>{if(type==='change')input.importChange=fn;listen(type,fn,...args);};
  const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
  const storage=new Map(storageEntries),urls=new Map(),downloads=[],frames=new Map();
  let id=0;
  class LocalImage extends Image {
    set src(url){
      const blob=urls.get(url);
      if(blob)blob.arrayBuffer().then(buffer=>{super.src=Buffer.from(buffer);});
      else super.src=url;
    }
  }
  class LocalURL extends URL {
    static createObjectURL(blob){const url='blob:'+(++id);urls.set(url,blob);return url;}
    static revokeObjectURL(url){urls.delete(url);}
  }
  function Option(label,value){const el=document.createElement('option');el.textContent=label;el.value=value??label;return el;}
  // Exercise the app's actual snapshot/ZIP paths with an ephemeral request store.
  const drafts=new Map(startupDraft?[['latest',startupDraft]]:[]);
  const db={transaction(){
    const tx={objectStore:()=>({
      get:key=>({result:drafts.get(key)}),
      put:(value,key)=>{drafts.set(key,value);return {result:key};},
      delete:key=>({result:drafts.delete(key)})
    })};
    queueMicrotask(()=>tx.oncomplete());
    return tx;
  }};
  const indexedDB={open(name){
    if(name!==(file.startsWith('beta/')?'IFS_BETA_Local_Draft':html.includes('ifs-offline-test:')?'IFS_OFFLINE_TEST_Local_Draft':'IFS_Local_Draft'))throw Error('No other IndexedDB stores in fixture');
    const req={result:db};
    queueMicrotask(()=>req.onsuccess());
    return req;
  }};
  const env={console,document,indexedDB,HTMLElement,HTMLInputElement,HTMLSelectElement,HTMLCanvasElement,
    Option,URL:LocalURL,Blob,File,Image:LocalImage,TextEncoder,TextDecoder,crypto,CompressionStream,Response,DOMMatrix,Path2D,
    setTimeout:(f,t,...args)=>{const h=setTimeout(f,t,...args);if(t>1000)h.unref();return h;},clearTimeout,setInterval:()=>0,clearInterval,
    Date,performance,Event:window.Event,CustomEvent:window.CustomEvent,MutationObserver:window.MutationObserver,
    requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:k=>frames.delete(k),
    getComputedStyle:el=>el.style,navigator:{userAgent:'DOM fixture',platform:'test'},
    location:new URL('file:///studio/index.html'),innerWidth:width,innerHeight:height,devicePixelRatio:2,
    addEventListener:window.addEventListener.bind(window),removeEventListener:window.removeEventListener.bind(window),
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    confirm:()=>true,alert:console.log,matchMedia:()=>({matches:false}),isSecureContext:false};
  env.window=env;
  const ctx=vm.createContext(env);
  const script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
  const run=code=>vm.runInContext(code,ctx,{filename:file});
  const hooks=`window.api={frameType73,stampPlan,TRAVEL_STAMPS64,effectivePhotoRotation,planPrintSheets,chooseLayout,makeRecord,gridLayout,smartRows,filmOf,PAPERS,FILMS,getPageCount,pageRecords,cardsForPage,setPage,locationOf,clearanceForPage,unsafePages,exportZIP,get records(){return records},get layout(){return currentLayout},get selected(){return selectedPreviewRecord},get cards(){return centeredCardsForPage(pageIndex)},importPhotos:typeof importPhotos==="function"?importPhotos:null,get importing(){return isBatchImporting},importProject,exportProject,exportPNG,exportPDF,relayout,draw};`;
  run(script.slice(0,script.lastIndexOf('})();'))+hooks+'})();');
  document.addEventListener('click',e=>{if(e.target.tagName==='A'&&e.target.download)downloads.push({name:e.target.download,blob:urls.get(e.target.href)});});
  async function flush(){
    for(let i=0;i<8;i++){
      await new Promise(resolve=>setImmediate(resolve));
      if(!frames.size)return;
      const batch=[...frames.values()];frames.clear();
      batch.forEach(fn=>fn());
    }
    if(frames.size)throw Error('UI did not settle');
  }
  return {env,api:env.api,$,all,downloads,flush,urls,drafts};
}
function photo(i,landscape=false){
  const c=createCanvas(landscape?400:300,landscape?300:400),g=c.getContext('2d');
  g.fillStyle=['#eeeae3','#e4eff1','#ebebd9','#f4e8ec'][i%4];g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#cac7c2';g.fillRect(70,65,70+i*8,100);
  return new File([c.toBuffer('image/png')],i+'.png',{type:'image/png',lastModified:1700000000000});
}
module.exports={studio,photo};
