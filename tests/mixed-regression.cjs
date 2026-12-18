'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {inflateSync}=require('node:zlib');
const {studio,photo}=require('./studio-dom.cjs');
const frame='.canvasDock76 [data-tool76=frame]';
const size=k=>'#filmButtons [data-key='+k+']';
const live=api=>Array.from(api.records).filter(r=>r.file);
const keys=api=>live(api).map(r=>r.printSize);
const epsilon=1e-5;
async function start(n,paper='5r',initial='mini'){
 const app=studio('offline-test/index.html',390,844);
 const {api,env,$,flush}=app;
 app.click=async sel=>{
  const el=typeof sel==='string'?$(sel):sel;
  assert.ok(el&&!el.hidden&&!el.disabled,String(sel));
  el.click();await flush();
 };
 app.change=async (sel,v)=>{
  $(sel).value=String(v);$(sel).dispatchEvent(new env.Event('change',{bubbles:true}));await flush();
 };
 await flush();
 await app.change('#startSize',initial);
 await app.change('#paperType',paper);
 $('#outputPpi').value='300';
 await api.importPhotos(Array.from({length:n},(_,i)=>photo(i,!!(i%2))));
 await flush();
 return app;
}
function verify(api,L,list,limit=40){
 const found=new Set();
 assert.ok(L&&L.sheets.length);
 for(const [page,s] of L.sheets.entries()){
  assert.ok(s.records.length>0&&s.cards.length<=limit);
  assert.equal(s.records.length,s.cards.length);
  const margins=[Infinity,Infinity,Infinity,Infinity];
  s.cards.forEach((c,j)=>{
   const r=s.records[j],f=api.filmOf(r);
   assert.ok(!found.has(r));found.add(r);
   assert.equal(L.locations.get(r).p,page);
   assert.equal(L.locations.get(r).j,j);
   assert.equal(c.w,c.mode===f.native?f.w:f.h);
   assert.equal(c.h,c.mode===f.native?f.h:f.w);
   if(r.cardOrient!=='auto')assert.equal(c.mode,r.cardOrient);
   if(L.mode==='auto')assert.equal(c.mode,s.cards[0].mode);
   [c.x,L.PW-c.x-c.w,c.y,L.PH-c.y-c.h].forEach((v,i)=>{
    assert.ok(v>=3.2-epsilon);margins[i]=Math.min(margins[i],v);
   });
   assert.ok(s.cards.actualGap>=L.baseGap-epsilon);
   for(const q of s.cards.slice(0,j)){
    const space=Math.max(q.x-c.x-c.w,c.x-q.x-q.w,q.y-c.y-c.h,c.y-q.y-q.h);
    assert.ok(space>=s.cards.actualGap-epsilon,'collision or gap violation');
   }
  });
  assert.ok(Math.abs(margins[0]-margins[1])<epsilon&&Math.abs(margins[2]-margins[3])<epsilon);
 }
 assert.equal(found.size,list.length);
 assert.ok(list.every(r=>found.has(r)));
}
test('one change is local, batch size is opt-in, undo tracks the active record across pages',async()=>{
 const {api,click,all,$,flush}=await start(4);
 const [a,b,c,d]=live(api);
 Object.assign(b,{frameStyle:'diary',captionText:'保留',zoom:1.4,dx:.3});api.draw();await flush();
 await click(frame);await click(size('wide'));
 assert.deepEqual(keys(api),['wide','mini','mini','mini']);
 assert.equal(api.selected,a);
 assert.match($('.sizeBar').textContent,/成品尺寸/);
 assert.equal($(size('wide')).getAttribute('aria-pressed'),'true');
 await click('.sizeBar button');
 const checked=all('.batchEffects107 input').filter(e=>e.checked);
 assert.deepEqual(checked.map(e=>e.value),['size']);
 await click(all('.photoThumb76')[1]);
 await click('.batchFooter107 .primary');
 assert.deepEqual(keys(api),['wide','wide','mini','mini']);
 assert.deepEqual([b.frameStyle,b.captionText,b.zoom,b.dx],['diary','保留',1.4,.3]);
 assert.deepEqual(live(api),[a,b,c,d]);
 assert.equal(api.getPageCount(),2);
 assert.deepEqual(Array.from(api.pageRecords(0)),[a,c]);
 assert.deepEqual(Array.from(api.pageRecords(1)),[b,d]);
 await click(all('.photoThumb76')[1]);
 assert.equal(api.selected,b);
 assert.equal($('#sheetJump').value,'1');
 await click(all('.canvasActions76 button')[0]);assert.equal(b.printSize,'mini');
 await click(all('.canvasActions76 button')[1]);assert.equal(b.printSize,'wide');
 assert.equal(api.selected,b);
 assert.equal(all('.photoThumb76 .thumbSize')[1].textContent,'Wide');
 await api.importPhotos([photo(9)],1);await flush();
 assert.equal(api.records[1].printSize,'wide');
 await api.importPhotos([photo(8)]);await flush();
 assert.equal(api.records[4].printSize,'mini');
 verify(api,api.layout,live(api));
});
test('nonadjacent photos are removed together and restored by identity',async()=>{
 const {api,click,all,$,flush}=await start(4);
 const [a,b,c,d]=live(api);a.printSize=b.printSize='wide';
 api.relayout();await flush();
 await click(all('.photoThumb76')[3]);await click('.canvasSave76');
 assert.equal(api.selected,d);
 assert.deepEqual(Array.from(api.pageRecords(1)),[b,d]);
 await click('#clearAll');
 assert.deepEqual(live(api),[a,c]);
 a.captionText='new';
 await $('#restoreRemoved').onclick();await flush();
 assert.deepEqual(live(api),[a,b,c,d]);assert.equal(api.selected,d);
 assert.equal(a.captionText,'new');assert.equal($('#sheetJump').value,'1');
 verify(api,api.layout,[a,b,c,d]);
});
test('invalid paper retains the oversize photo, prevents all exports, and can recover in place',async()=>{
 const {api,change,$,click,flush,downloads}=await start(2);
 await click(frame);await click(size('wide'));
 const original=api.selected;await change('#paperType','3r');
 assert.equal(api.layout,null);
 assert.equal(api.selected,original);
 assert.ok($('#pdfBtn').disabled&&$('#pngBtn').disabled&&$('#zipBtn').disabled);
 assert.match($('#preflightRisk97').textContent,/第 1 张 Wide/);
 await api.exportPDF();await api.exportZIP();await api.exportPNG();await flush();
 assert.equal(downloads.length,0);
 await click('.canvasSave76');await click('#comparePapers');
 const options=Array.from($('#paperChoices').querySelectorAll('button'));
 assert.ok(options.length&&!options.some(b=>b.textContent.startsWith('3R ')));
 await click(options.find(b=>b.textContent.startsWith('5R ')));
 assert.equal(api.selected,original);
 assert.equal(api.getPageCount(),1);assert.equal($('#pdfBtn').disabled,false);
 assert.deepEqual(keys(api),['wide','mini']);
});
test('paper comparison suggests a smaller gap only if it saves a sheet and waits for a click',async()=>{
 const {api,click,$,flush}=await start(3,'6r','square');
 assert.deepEqual(keys(api),['square','square','square']);
 api.records[2].printSize='wide';api.relayout();await flush();
 assert.equal(api.getPageCount(),2);
 await click('.canvasSave76');await click('#comparePapers');
 assert.match($('#saveSheet').textContent,/2 mm.*节省 1 页/);
 assert.equal($('#gapMm').value,'4');assert.equal(api.getPageCount(),2);
 await click('#saveSheet');
 assert.equal($('#gapMm').value,'2');assert.equal(api.getPageCount(),1);
 assert.deepEqual(keys(api),['square','square','wide']);verify(api,api.layout,live(api));
 assert.ok($('#paperChoices').hidden);
});
test('mixed files round-trip with their sizes, older drafts inherit the saved default and malformed drafts fail safely',async()=>{
 const {api,downloads,$,drafts,flush,all,click}=await start(4,'5r','square');
 const original=['wide','square','go','mini'];
 original.forEach((k,i)=>api.records[i].printSize=k);api.relayout();await flush();
 await click(all('.photoThumb76')[3]);
 await $('#draftSave').onclick();await flush();
 const draft=drafts.get('latest'),manifest=JSON.parse(draft.json);
 assert.equal(manifest.version,55);assert.deepEqual(manifest.photos.map(r=>r.printSize),original);
 await api.exportProject(true);await flush();
 const file=downloads.pop();assert.match(file.name,/_V55\.ifsproj$/);
 api.records[0].printSize='zink20';
 assert.equal(await api.importProject(file.blob),true);await flush();
 assert.deepEqual(keys(api),original);verify(api,api.layout,live(api));
 await $('#draftRestore').onclick();await flush();
 assert.deepEqual(keys(api),original);assert.equal(api.selected.file.name,'3.png');
 manifest.photos[1].printSize='unsupported';draft.json=JSON.stringify(manifest);
 const before=api.selected;
 await $('#draftRestore').onclick();await flush();
 assert.equal(api.selected,before);assert.deepEqual(keys(api),original);
 assert.match($('#projectStatus').textContent,/成品尺寸无效/);
 manifest.version=54;for(const r of manifest.photos)delete r.printSize;
 delete manifest.settings.defaultSize;manifest.settings.filmKey='wide';draft.json=JSON.stringify(manifest);
 await $('#draftRestore').onclick();await flush();
 assert.deepEqual(keys(api),Array(4).fill('wide'));
});
function images(bytes){
 const out=[];
 for(const match of bytes.toString('latin1').matchAll(/\/Subtype \/Image .*?\/FlateDecode \/Length (\d+) >>\nstream\n/g)){
  const start=match.index+match[0].length;
  out.push(inflateSync(bytes.subarray(start,start+Number(match[1]))));
 }
 return out;
}
test('5R mixed PDF proof matches the chosen sheet, crop guides add no ink in any finished frame',async()=>{
 const {api,$,flush,downloads}=await start(4);
 const list=live(api);list[0].printSize=list[1].printSize='wide';api.relayout();await flush();
 const pdf=async p=>{
  await api.exportPDF(p);await flush();const file=downloads.pop();assert.ok(file,$('#message').textContent);
  assert.match(file.name,/mixed/);return images(Buffer.from(await file.blob.arrayBuffer()));
 };
 $('#cropMarks').checked=false;const clean=await pdf();
 $('#cropMarks').checked=true;const marked=await pdf(),proof=await pdf(1);
 assert.equal(clean.length,2);assert.equal(marked.length,2);assert.equal(proof.length,1);
 assert.ok(proof[0].equals(marked[1])&&!proof[0].equals(marked[0]));
 const px=d=>d*300/25.4,width=Math.round(px(api.layout.PW));
 for(const [i,img] of marked.entries()){
  assert.ok(!img.equals(clean[i]));
  for(const c of api.cardsForPage(i)){
   const left=Math.ceil(px(c.x)),right=Math.floor(px(c.x+c.w));
   for(let y=Math.ceil(px(c.y));y<Math.floor(px(c.y+c.h));y++){
    const start=3*(y*width+left),end=3*(y*width+right);
    assert.ok(img.subarray(start,end).equals(clean[i].subarray(start,end)));
   }
  }
 }
});
test('6 × 6 inch square paper interlocks four Mini frames instead of three rows-based slots',async()=>{
 const {api,change,$}=await start(4);
 $('#customW').value=$('#customH').value='152.4';
 await change('#paperType','custom');
 assert.equal(api.smartRows(152.4,152.4,4,40,{loaded:0,portrait:0,landscape:0}).count,3);
 assert.equal(api.getPageCount(),1);
 assert.equal(api.layout.count,4);
 const cards=api.cards;
 assert.equal(cards.filter(c=>c.mode==='landscape').length,2);
 for(const [i,c] of cards.entries()){
  assert.deepEqual([c.w,c.h].sort(),[54,86]);
  assert.ok(Math.min(c.x,c.y,152.4-c.x-c.w,152.4-c.y-c.h)>=3.2-epsilon);
  for(const q of cards.slice(0,i))assert.ok(Math.max(c.x-q.x-q.w,q.x-c.x-c.w,c.y-q.y-q.h,q.y-c.y-c.h)>=4-epsilon);
 }
});
test('automatic Wide placement rotates with its caption and leaves manual rotation untouched',()=>{
 const {api}=studio();
 const r={...api.makeRecord(0),printSize:'wide',img:{naturalWidth:1400,naturalHeight:900}};
 assert.equal(api.effectivePhotoRotation(r,62,99,'portrait'),270);
 assert.equal(api.effectivePhotoRotation(r,99,62,'landscape'),0);
 r.autoRotate=false;r.rotate=180;
 assert.equal(api.effectivePhotoRotation(r,62,99,'portrait'),180);
});
test('seven sizes, all standard papers, rotation, gap stability, custom stock and 240-photo limit',()=>{
 const {api}=studio(),names=Object.keys(api.FILMS);
 const batch=names=>names.map((k,i)=>({...api.makeRecord(i),printSize:k,file:{}}));
 const eight=batch(['wide','wide','mini','mini','square','square','mini','go']);
 for(const [name,count] of Object.entries({'4r':5,'5r':4,'6r':2,'a4':1})){
  for(const gap of [4,3,2]){
   const L=api.planPrintSheets(eight,api.PAPERS[name],gap,40,'mixed');
   assert.ok(L.sheets.length<=count);verify(api,L,eight);
  }
 }
 const full=batch(Array.from({length:240},(_,i)=>names[i%7]));
 verify(api,api.planPrintSheets(full,api.PAPERS.a4,4,8,'mixed'),full,8);
 let seed=184;
 const rand=n=>{seed=seed*16807%2147483647;return seed%n;};
 for(const [k,paper] of Object.entries({...api.PAPERS,custom:{wide:301.8,short:171.6}})){
  for(let j=0;j<6;j++){
   const list=batch(Array.from({length:7+rand(16)},(_,i)=>k==='3r'?(i%2?'go':'zink20'):names[rand(names.length)]));
   if(j%2)for(const r of list)r.cardOrient=['auto','portrait','landscape'][rand(3)];
   const gap=[1,3,4,6,9,12][j],limit=1+rand(12);
   const L=api.planPrintSheets(list,paper,gap,limit,j%3?'mixed':'auto');
   if(!L){
    assert.ok(['3r','4r'].includes(k)&&list.some(r=>r.cardOrient!=='auto'));
    continue;
   }
   verify(api,L,list,limit);
  }
 }
});

test('dragging a Wide to the front saves a 5R sheet, keeps identity and updates PDF and draft',async()=>{
 const {api,all,$,env,flush,downloads,drafts,click}=await start(10);
 const original=live(api),last=original[9];
 const sizes=['square','square','mini','wide','mini','square','square','mini','mini','wide'];
 original.forEach((r,i)=>r.printSize=sizes[i]);
 Object.assign(last,{zoom:1.7,dx:.3,captionText:'保留文字',frameStyle:'diary'});
 api.relayout();await flush();
 assert.equal(api.getPageCount(),5);
 await click(all('.photoThumb76')[9]);await click('.canvasSave76');
 const strip=$('.photoStrip76'),track=$('.thumbTrack'),buttons=all('.photoThumb76');
 strip.classList.add('vertical91');
 track.getBoundingClientRect=()=>({left:0,right:90,top:0,bottom:1000});
 buttons.forEach((b,i)=>b.getBoundingClientRect=()=>({top:100*i,height:90,width:90}));
 const pointer=(type,y)=>buttons[9].dispatchEvent(Object.assign(new env.Event(type,{bubbles:true}),
  {button:0,pointerId:1,pointerType:'mouse',clientX:45,clientY:y}));
 pointer('pointerdown',945);pointer('pointermove',45);
 assert.ok(buttons[0].classList.contains('insertBefore'));
 assert.deepEqual(live(api),original);
 pointer('pointercancel',45);
 assert.equal($('.floatingThumb'),null);assert.deepEqual(live(api),original);
 pointer('pointerdown',945);pointer('pointermove',45);pointer('pointerup',45);await flush();
 assert.deepEqual(live(api),[last,...original.slice(0,-1)]);
 assert.equal(api.selected,last);
 assert.equal($('#sheetJump').value,'0');
 assert.equal(api.getPageCount(),4);
 assert.match($('#message').textContent,/用纸 5 → 4 张/);
 assert.equal($('.photoThumb76')._record76,last);
 assert.equal($('.thumbSize').textContent,'Wide');
 assert.deepEqual([last.slot,last.zoom,last.dx,last.captionText,last.frameStyle],[0,1.7,.3,'保留文字','diary']);
 verify(api,api.layout,live(api));
 await $('#draftSave').onclick();await flush();
 assert.deepEqual(JSON.parse(drafts.get('latest').json).photos.map(p=>p.fileName),live(api).map(r=>r.file.name));
 await api.exportPDF();await flush();
 const pdf=Buffer.from(await downloads.pop().blob.arrayBuffer()).toString('latin1');
 assert.equal((pdf.match(/\/Type \/Page\b/g)||[]).length,4);
});

test('a quick swipe scrolls, a held touch inserts, and batch selection prevents sorting',async()=>{
 const {api,all,$,env,flush,click}=await start(4);
 const [a,b,c,d]=live(api);
 const thumb=()=>all('.photoThumb76')[0];
 const strip=$('.photoStrip76');
 const touch=(type,x)=>{
  const p={identifier:1,clientX:x,clientY:22};
  const e=Object.assign(new env.Event(type,{bubbles:true,cancelable:true}),{touches:[p],changedTouches:[p]});
  thumb().dispatchEvent(e);return e;
 };
 $('.thumbTrack').getBoundingClientRect=()=>({left:0,right:200,top:0,bottom:44});
 all('.photoThumb76').forEach((b,i)=>b.getBoundingClientRect=()=>({left:50*i,width:44,height:44}));
 touch('touchstart',22);assert.ok(!touch('touchmove',140).defaultPrevented);touch('touchend',140);
 assert.deepEqual(live(api),[a,b,c,d]);
 touch('touchstart',22);await new Promise(resolve=>setTimeout(resolve,350));
 assert.ok($('.floatingThumb'));
 assert.ok(touch('touchmove',140).defaultPrevented);touch('touchend',140);await flush();
 assert.deepEqual(live(api),[b,c,a,d]);assert.equal(api.selected,a);
 const step=()=>thumb().dispatchEvent(Object.assign(new env.Event('keydown',{bubbles:true}),{altKey:true,key:'ArrowRight'}));
 step();await flush();assert.deepEqual(live(api),[c,b,a,d]);
 await click(frame);await click('.sizeBar button');
 assert.ok(strip.classList.contains('multi82'));
 step();await flush();assert.deepEqual(live(api),[c,b,a,d]);
});

test('4R 600 PPI full guides run along every waste edge after trimming margins, without changing the cards',async()=>{
 const {api,$,change,flush,downloads,click,env}=await start(2,'4r');
 api.records[0].printSize='square';
 api.relayout();await flush();
 await click('.canvasSave76');
 assert.equal($('#cropStyle').value,'full');
 assert.equal($('#trimHint').hidden,false);
 const cards=Array.from(api.cards,c=>({...c}));
 assert.equal(cards.length,2);
 const ppi=600,px=mm=>mm*ppi/25.4;
 $('#outputPpi').value=String(ppi);
 const width=Math.round(px(api.layout.PW)),height=Math.round(px(api.layout.PH));
 async function proof(){
  await api.exportPDF(0);await flush();
  const [rgb]=images(Buffer.from(await downloads.pop().blob.arrayBuffer()));
  assert.equal(rgb.length,width*height*3);return rgb;
 }
 const full=await proof();
 await change('#cropStyle','corners');
 assert.equal($('#trimHint').hidden,true);
 const corners=await proof();
 $('#cropMarks').checked=false;$('#cropMarks').dispatchEvent(new env.Event('change'));await flush();
 assert.equal($('#cropStyle').disabled,true);
 const clean=await proof();
 assert.ok(!corners.equals(clean));
 assert.deepEqual(Array.from(api.cards,c=>({...c})),cards);
 for(const c of cards){
  const x=px(c.x),y=px(c.y),r=px(c.x+c.w),b=px(c.y+c.h);
  for(let row=Math.ceil(y);row<Math.floor(b);row++){
   const first=(row*width+Math.ceil(x))*3,end=(row*width+Math.floor(r))*3;
   assert.ok(full.subarray(first,end).equals(clean.subarray(first,end)));
  }
  // Ignore the corners entirely. Check the pitch and coverage all along each side.
  function check(start,end,offset){
   let hits=0,blank=0;
   for(let i=Math.ceil(start);i<Math.floor(end);i++){
    const at=3*offset(i);
    assert.equal(corners[at],clean[at]);
    if(full[at]<180){hits++;blank=0;}else blank++;
    assert.ok(blank<=Math.ceil(px(1.5))+1);
   }
   assert.ok(hits/(end-start)>.60&&hits/(end-start)<.74);
  }
  for(const col of [Math.floor(x-px(.08)),Math.floor(r+px(.08))])check(y,b,i=>i*width+col);
  for(const row of [Math.floor(y-px(.08)),Math.floor(b+px(.08))])check(x,r,i=>row*width+i);
 }
});

test('crop style survives project import and pre-style drafts retain the on/off setting',async()=>{
 const {api,$,change,drafts,downloads,flush}=await start(1,'4r');
 await change('#cropStyle','corners');
 await api.exportProject(true);await flush();
 await change('#cropStyle','full');
 assert.equal(await api.importProject(downloads.pop().blob),true);await flush();
 assert.equal($('#cropStyle').value,'corners');
 await $('#draftSave').onclick();await flush();
 const saved=drafts.get('latest'),manifest=JSON.parse(saved.json);
 assert.equal(manifest.settings.cropStyle,'corners');
 delete manifest.settings.cropStyle;
 manifest.settings.cropMarks=false;saved.json=JSON.stringify(manifest);
 await $('#draftRestore').onclick();await flush();
 assert.equal($('#cropMarks').checked,false);
 assert.equal($('#cropStyle').value,'full');
 assert.ok($('#cropStyle').disabled&&$('#trimHint').hidden);
});
