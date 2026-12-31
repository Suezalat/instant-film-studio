'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const path=require('node:path'),vm=require('node:vm');
const {inflateSync}=require('node:zlib');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {studio,photo}=require('./studio-dom.cjs');

const keys=['wish','wish-red','cheer','cheer-red'];
const dir=path.join(__dirname,'../beta');
const selector=k=>'[data-art27="'+k+'"]';
const tool=k=>'.canvasDock76 [data-tool76="'+k+'"]';
async function setup(width=390,count=1){
 const app=studio('beta/index.html',width,844,{storageEntries:[['ifs-beta:ifs_onboarding_seen_v2','1']]});
 const {env,$,api,flush}=app;
 const Local=env.Image;
 env.Image=class extends Local{
  set src(s){
   if(typeof s==='string'&&s.startsWith('./frames-2027/')){
    assert.ok(keys.some(k=>s==='./frames-2027/'+k+'.webp'));
    if(app.offline){queueMicrotask(()=>this.onerror());return;}
    s=path.join(dir,s);
   }
   super.src=s;
  }
 };
 await flush();
 $('#outputPpi').value='300';
 await api.importPhotos(Array.from({length:count},(_,i)=>photo(i)));
 await flush();$(tool('frame')).click();await flush();
 app.bytes=async format=>{
  await api['export'+format]();await flush();
  const item=app.downloads.pop();assert.ok(item,$('#message').textContent);
  return Buffer.from(await item.blob.arrayBuffer());
 };
 return app;
}
const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
async function pngCanvas(bytes){
 const im=await loadImage(bytes),c=createCanvas(im.width,im.height);
 c.getContext('2d').drawImage(im,0,0);
 return c;
}
function pdfRGB(bytes){
 const match=/\/Subtype \/Image \/Width (\d+) \/Height (\d+) [^\n]*\/FlateDecode \/Length (\d+) >>\nstream\n/.exec(bytes.toString('latin1'));
 assert.ok(match);
 const start=match.index+match[0].length;
 return inflateSync(bytes.subarray(start,start+Number(match[3])));
}
function redFraction(c){
 const data=pixels(c);let n=0;
 for(let i=0;i<data.length;i+=4)if(data[i]>165&&data[i+1]<90&&data[i+2]<100)n++;
 return n/(c.width*c.height);
}

test('2027: four mobile swatches, immediate export waits for real artwork, PNG = PDF on a rotated Mini',async()=>{
 const {$,all,api,bytes}=await setup();
 assert.deepEqual(all('[data-art27]').map(e=>e.dataset.art27),keys);
 assert.equal(api.selected.artFrame,'');
 $('#cardOrientMode').value='landscape';api.relayout();
 const distinct=new Set();
 for(const key of keys){
  const button=$(selector(key));button.click();
  assert.equal(button.getAttribute('aria-pressed'),'true');
  const png=await pngCanvas(await bytes('PNG')),rgba=pixels(png);
  assert.equal(api.cards[0].mode,'landscape');
  assert.ok(redFraction($('#sharedPhotoCanvas'))>.04);
  const fraction=redFraction(png);
  assert.ok(fraction>.01);distinct.add(fraction);
  const pdf=pdfRGB(await bytes('PDF')),rgb=Buffer.alloc(rgba.length/4*3);
  for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}
  assert.ok(rgb.equals(pdf),key);
 }
 assert.equal(distinct.size,4);
 $('.artHead27 button').click();
 assert.equal(api.selected.artFrame,'');assert.equal(api.filmOf(api.selected).imgH,62);
 assert.ok(redFraction($('#sharedPhotoCanvas'))<.001);
});

test('2027: artwork respects card geometry and the two red frames stay closed on Wide, Square and ZINK',async()=>{
 const {$,api,flush,bytes}=await setup(1280);
 for(const key of ['wish-red','cheer-red']){
  $(selector(key)).click();await bytes('PNG');
  for(const size of ['wide','square','zink20']){
   const f=api.FILMS[size];
   Object.assign(api.selected,{printSize:size,autoRotate:false,cardOrient:f.native});
   api.relayout();await flush();
   const actual=api.filmOf(api.selected);
   assert.deepEqual([actual.w,actual.h,actual.imgW,actual.imgH],[f.w,f.h,f.w,f.h]);
   const c=$('#sharedPhotoCanvas'),p=pixels(c),w=c.width,h=c.height;
   const red=(x,y)=>{const i=(w*y+x)*4;return p[i]>160&&p[i+1]<100;};
   const samples=[];
   for(let x=2;x<w-2;x+=3)samples.push(red(x,2),red(x,h-3));
   for(let y=2;y<h-2;y+=3)samples.push(red(2,y),red(w-3,y));
   assert.ok(samples.filter(Boolean).length/samples.length>.93,key+' '+size);
   assert.ok(red(Math.floor(w*.52),2)&&red(2,Math.floor(h*.60)),key+' '+size+' rail gap');
   assert.ok(!red(Math.floor(w/2),Math.floor(h/2)));
   assert.equal($('.artInset27').hidden,size==='zink20');
  }
 }
});
test('2027: select, preserve caption, batch, undo, redo, project and draft recovery',async()=>{
 const {$,all,api,flush,downloads,drafts}=await setup(375,2);
 const [a,b]=api.records;
 $(selector('cheer-red')).click();await flush();
 assert.equal(b.artFrame,'');assert.equal(api.filmOf(a).imgW,54);
 const toggle=$('.artInset27 input');toggle.checked=true;toggle.onchange();await flush();
 assert.equal(api.filmOf(a).imgW,46);assert.equal(api.filmOf(a).imgH,62);
 assert.equal(a.artInset,true);assert.equal(a.frameStyle,'classic');
 $(tool('multi')).click();await flush();
 const frame=all('.batchEffect107 input').find(e=>e.value==='frame');
 frame.checked=true;frame.onchange();
 all('.multiPanel82 button').find(e=>e.textContent==='全部其他照片').click();
 $('.batchFooter107 .primary').click();await flush();
 assert.equal(b.artFrame,'cheer-red');assert.equal(b.artInset,true);
 all('.photoThumb76')[1].click();await flush();
 const history=all('.canvasActions76 button');
 history[0].click();await flush();assert.equal(b.artFrame,'');assert.equal(b.artInset,false);
 history[1].click();await flush();assert.equal(b.artFrame,'cheer-red');
 await $('#draftSave').onclick();await flush();
 assert.equal(JSON.parse(drafts.get('latest').json).photos[1].artFrame,'cheer-red');
 await api.exportProject(true);await flush();
 const backup=downloads.pop().blob;
 assert.ok(backup.size<100000,'no embedded copies of full resolution artwork');
 assert.equal(await api.importProject(backup),true);
 await flush();assert.equal(api.records[1].artFrame,'cheer-red');assert.ok(api.records[0].artInset);
 await $('#draftRestore').onclick();await flush();
 assert.equal(api.records[1].artFrame,'cheer-red');assert.equal(api.records[1].artInset,true);
});
test('2027: unavailable art stops export and a retry can recover',async()=>{
 const app=await setup(320);
 app.offline=true;app.$(selector('wish')).click();
 await app.api.exportPNG();await app.flush();
 assert.equal(app.downloads.length,0);assert.match(app.$('#message').textContent,/跨年相框未加载/);
 app.offline=false;
 const result=await app.bytes('ZIP');assert.equal(result.toString('ascii',0,2),'PK');
 assert.ok(redFraction(app.$('#sharedPhotoCanvas'))>.04);
});
test('2027: optional art cache tolerates a failed download and reuses a recovered file offline',async()=>{
 const html=readFileSync(path.join(dir,'index.html'),'utf8');
 const manifest=JSON.parse(readFileSync(path.join(dir,'manifest.webmanifest')));
 const scope='https://example.test/instant-film-studio/beta/',handlers={},store=new Map();
 const cache={addAll:async()=>{},put:async(k,r)=>store.set(k,r),match:async k=>k.endsWith('index.html')?new Response(html):
   k.endsWith('webmanifest')?new Response(JSON.stringify(manifest)):store.get(k)?.clone()};
 let fail=true;
 const fetch=async req=>{
  const u=req.url||req;
  if(!u.includes('frames-2027')||fail&&u.endsWith('wish.webp'))throw Error('offline');
  return new Response('OK',{headers:{'Content-Type':'image/webp'}});
 };
 vm.runInNewContext(readFileSync(path.join(dir,'sw.js'),'utf8'),{
  self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn},
  caches:{open:async()=>cache},fetch,URL,Request,Response
 });
 await new Promise(resolve=>handlers.install({waitUntil:resolve}));
 assert.equal(store.size,3);
 const read=k=>new Promise(resolve=>handlers.fetch({request:new Request(scope+'frames-2027/'+k+'.webp'),respondWith:resolve}));
 fail=false;await read('wish');assert.equal(store.size,4);fail=true;
 for(const k of keys)assert.equal(await (await read(k)).text(),'OK');
});
