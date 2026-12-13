// Node >=22. Dev dependency only: npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
// Run with node --test tests/print-regression.cjs. The actual inline app functions run on a CPU canvas.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createCanvas, loadImage, Path2D} = require('@napi-rs/canvas');
const {inflateSync} = require('node:zlib');

function app(file) {
  const html = fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  const src = html.slice(html.indexOf('<script>')+8, html.lastIndexOf('</script>'));
  new vm.Script(src, {filename:file});
  function part(from,to) {
    const i=src.indexOf(from),j=src.indexOf(to,i+from.length);
    assert.ok(i>=0 && j>i, 'Missing app section '+from+' … '+to);
    return src.slice(i,j);
  }
  const candidate = file.includes('offline-test');
  const settings={paperType:'custom',customW:'180',customH:'102',gapMm:'1',cutGapTarget:'1',
    skewReserve:'1',feedReserve:'1',printerBorder:'2',maxSlots:'3',cardOrientMode:'portrait',safeMargin:'3.2'};
  const controls=Object.fromEntries(Object.entries(settings).map(([key,value])=>['#'+key,{value}]));
  controls['#cropMarks']={checked:true};
  controls['#showSafeGuides']={checked:false};
  const context=vm.createContext({
    $, document:{createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1);}},
    Path2D, TextEncoder, TextDecoder, Blob, CompressionStream, Response, crypto, URL, console,
    fontTasks72:()=>[], fontText72:()=>'', controls
  });
  function $(selector){assert.ok(controls[selector],selector);return controls[selector];}
  const run=code=>vm.runInContext(code,context,{filename:file});
  run([
    'let cv,ctx,renderPpi=300,calibration={scale:1,dx:0,dy:0,angle:0};',
    part('const PX=','\n'),part('const FILMS=', 'let printJobs='),
    part('let importOrdinal=', 'let calibration='),
    part('function getPageCapacity','function msg('),part('function film(){','function parseNumber'),
    part('const BORDER_COLORS=',candidate?'const localFontBase86=':'const OPEN_FONTS72='),
    part('const NUMBER_REPLACEMENTS=', 'function parseCubeLut'),
    part('function filmAtmosphere(', 'function clearanceForPage('),
    part('function cleanDate(', 'async function loadFileIntoSlot('),
    part('function sourcePhotoDirection(', 'function draw(){'),
    part('const CRC32_TABLE=', 'function startBatchExport('),
    part('const te=new TextEncoder();','\n'),
    part('function bytesPart(', 'async function exportPDF('),
    candidate?part('function singleOwner109(', 'function syncAppearance109('):'',
    candidate?part('function removalPlan110(', 'function clearSlot('):'',
    candidate?part('const BATCH_EFFECTS107=', 'function initCanvasUX82('):''
  ].join('\n'));
  return {run,context,controls,part};
}

async function photo(w,h,color) {
  const c=createCanvas(w,h), g=c.getContext('2d');
  g.fillStyle=color;g.fillRect(0,0,w,h);
  g.fillStyle='#f8e5ae';g.fillRect(w/4,h/4,w/2,h/3);
  return loadImage(c.toBuffer('image/png'));
}

async function setup(file) {
  const a=app(file);
  a.context.images=await Promise.all([photo(120,160,'#866'),photo(180,100,'#568'),photo(120,120,'#674')]);
  a.run(`records=images.map((img,i)=>({...makeRecord(i),img,file:{name:i+'.png'},date:'2026.12.13',
      frameStyle:['classic','darkroom','cinema'][i],borderColor:['white','cream','black'][i]}));
    currentLayout=chooseLayout();`);
  assert.equal(a.run('getPageCapacity()'),3);
  return a;
}

function rgb(c) {
  const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const out=Buffer.alloc(c.width*c.height*3);
  for(let i=0,j=0;i<data.length;i+=4){out[j++]=data[i];out[j++]=data[i+1];out[j++]=data[i+2];}
  return out;
}
async function pngPixels(png,w,h,ppi){
  assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
  const phys=png.indexOf('pHYs');assert.ok(phys>0);
  assert.equal(png.readUInt32BE(phys+4),Math.round(ppi/.0254));
  assert.equal(png.readUInt32BE(phys+8),Math.round(ppi/.0254));
  const image=await loadImage(png), c=createCanvas(w,h);
  c.getContext('2d').drawImage(image,0,0);return rgb(c);
}
function compareMarks(on,off,w,h,scale,cards) {
  const dots=[];
  for(const c of cards){
    const x0=Math.ceil(c.x*scale), x1=Math.floor((c.x+c.w)*scale);
    for(let y=Math.ceil(c.y*scale);y<Math.floor((c.y+c.h)*scale);y++){
      const lo=(y*w+x0)*3,hi=(y*w+x1)*3;
      assert.ok(on.subarray(lo,hi).equals(off.subarray(lo,hi)), 'ink inside finished card');
    }
  }
  for(const a of [...cards].sort((a,b)=>a.x-b.x).slice(0,2)){
    for(const y of [a.y,a.y+a.h]){
      let count=0;
      for(let row=Math.floor((y-.16)*scale);row<=Math.ceil((y+.16)*scale);row++){
        for(let x=Math.ceil((a.x+a.w+.2)*scale);x<Math.floor((a.x+a.w+.8)*scale);x++){
          const at=(row*w+x)*3;if(on[at]<224 && off[at]===255)count++;
        }
      }
      dots.push(count);
    }
  }
  assert.ok(dots.every(n=>n>0),'missing short crop guides, pixel counts '+dots.join('/'));
}
for(const file of ['index.html','offline-test/index.html']){
  for(const ppi of [300,450,600]) test(file+' PNG and lossless PDF at '+ppi+' PPI',async()=>{
    const {run,controls}=await setup(file),scale=ppi/25.4;
    const {PW,PH}=run('currentLayout'),w=Math.round(PW*scale),h=Math.round(PH*scale);
    const cards=run('centeredCardsForPage(0)');
    const png=Buffer.from(await (await run('exportPpi='+ppi+';pageBlob(0)')).arrayBuffer());
    const on=await pngPixels(png,w,h,ppi);
    const pdf=Buffer.from(await (await run('pdfImage(0).then(image=>createMultiPagePDF([image],currentLayout))')).arrayBuffer());
    assert.ok(pdf.includes('/MediaBox [ 0 0 '+(PW*72/25.4).toFixed(5)+' '+(PH*72/25.4).toFixed(5)+' ]'));
    const start=pdf.indexOf('stream\n',pdf.indexOf('/FlateDecode'))+7;
    assert.ok(start>7 && inflateSync(pdf.subarray(start,pdf.indexOf('\nendstream',start))).equals(on),'PNG / PDF differ');
    controls['#cropMarks'].checked=false;
    const off=rgb(run('makeExportCanvas(0)'));
    compareMarks(on,off,w,h,scale,cards);
  });
}

function importHarness(file) {
  const {run,context,part}=app(file), live=new Map(), files=[];
  let id=0, reads=0, message='';
  const {Image}=require('@napi-rs/canvas');
  class LocalImage extends Image {
    set src(url){super.src=live.get(url).buffer;}
  }
  Object.assign(context,{
    Image:LocalImage,files,ledger:{entries:[]},msg:t=>{message=t;},refreshUI(){},
    URL:{createObjectURL(f){const url='blob:'+ ++id;live.set(url,f);return url;},revokeObjectURL(url){live.delete(url);}}
  });
  run([
    part('async function loadFileIntoSlot(', 'function sourcePhotoDirection('),
    part('function calculateVisualHash(', 'function bitDistance('),
    part('async function decodeProjectPhoto(', 'async function importProject('),
    part('const dDefaults=', 'function dClamp('),part('function archiveBusy(', '\n'),
    part('async function importPhotos(', "$('#batchInput').addEventListener")
  ].join('\n'));
  const good=createCanvas(13,9).toBuffer('image/png');
  for(const name of ['a.png','bad.png','b.png','c.png']){
    const buffer=name==='bad.png'?Buffer.from('bad photo'):good;
    files.push({name,buffer,size:buffer.length,lastModified:1700000000000,
      async arrayBuffer(){reads++;return Uint8Array.from(buffer).buffer;}});
  }
  return {run,live,files,reads:()=>reads,message:()=>message};
}

for(const file of ['index.html','offline-test/index.html']){
  test(file+' damaged image leaves no hole and a failed replacement preserves edits',async()=>{
    const {run,live,reads,message,files}=importHarness(file);
    await run('importPhotos(files)');
    assert.equal(reads(),4);
    assert.equal(live.size,3);
    assert.equal(run('records.map(r=>r.file.name).join()'),'a.png,b.png,c.png');
    assert.match(message(),/成功导入 3 张.*1 张无法解码/);
    const hash=require('node:crypto').createHash('sha256').update(files[0].buffer).digest('hex').slice(0,32);
    assert.equal(run('records[0].exactHash'),hash);
    const url=run("records[0].frameStyle='diary';records[0].zoom=2;records[0].url");
    await run('importPhotos([files[1]],0)');
    assert.equal(run('records[0].url'),url);assert.ok(live.has(url));
    assert.equal(run('records[0].zoom'),2);assert.match(message(),/已保留/);
    await run('importPhotos([files[2]],0)');
    assert.equal(run('records[0].frameStyle'),'diary');assert.equal(run('records[0].zoom'),1);
    assert.equal(live.size,3);assert.ok(!live.has(url));
  });
  test(file+' last free slot, concurrency and stale decoder cleanup',async()=>{
    const {run,live,message}=importHarness(file);
    run('ensureRecords(239);records.forEach(r=>{r.file=r.img={};})');
    await run('Promise.all([importPhotos(files.slice(1)),importPhotos([files[0]])])');
    assert.equal(run('records[239].file.name'),'b.png');
    assert.match(message(),/成功导入 1 张.*1 张无法解码.*另有 1 张未导入/);
    assert.equal(run('records.length'),240);
    assert.equal(await run('const pending=loadFileIntoSlot(files[3],0);records[0]=makeRecord(0);pending'),false);
    assert.equal(live.size,1);
    assert.equal(run('records[0].file'),null);
  });
  test(file+' photo resolution includes placement, rotation, crop and calibration',()=>{
    const {run,part}=app(file);
    run(part('function effectiveSourcePpi(', 'function showOutputQuality('));
    run("const r={img:{naturalWidth:1150,naturalHeight:1550},autoRotate:true,zoom:1}");
    for(const mode of ['portrait','landscape']){
      assert.equal(run("effectiveSourcePpi(r,'"+mode+"',film(),1)"),635);
    }
    assert.equal(run("r.zoom=2;effectiveSourcePpi(r,'portrait',film(),1.05)"),635/2.1);
    assert.equal(run("r.zoom=1;r.autoRotate=false;r.rotate=90;effectiveSourcePpi(r,'portrait',film(),1)"),1150/62*25.4);
  });
  test(file+' hidden page renders only on demand and never supplies export pixels',async()=>{
    const {run,controls,context,part}=await setup(file);
    let draws=0;
    for(const id of ['layoutInfo','status','pngBtn','zipBtn','pdfBtn','printBtn','overflowWarning','pageIndicator','prevPage','nextPage','batchOverview'])controls['#'+id]={};
    const head=controls['#pinnedPreview']={dataset:{view:'frame'}};
    Object.assign(context,{syncPreviewPhoto(){},gradeSyncControls(){},previewSizing(){},showClearance(){},
      showOutputQuality(){},mismatchedPages:()=>[],unsafePages:()=>[],riskPages:()=>[],preflight97(){},
      newCanvas:()=>createCanvas(1,1),countPreview:()=>draws++});
    run(part('let paperPreviewDirty=', 'function registerBatch('));
    run(`cv=newCanvas();ctx=cv.getContext('2d');const render=renderCanvas;
      renderCanvas=(printing,...args)=>{if(!printing)countPreview();return render(printing,...args);};
      let selectedPreviewRecord=null;
      for(let i=0;i<12;i++){records[0].zoom=1+i/10;drawPrint();}`);
    assert.equal(draws,0);
    const before=rgb(run('exportPpi=300;makeExportCanvas(0)'));
    assert.equal(draws,0);
    head.dataset.view='paper';
    run('refreshPaperPreview();refreshPaperPreview()');
    assert.equal(draws,1);
    assert.ok(rgb(run('cv')).equals(before));
    run('records[1].borderColor="black";drawPrint()');
    assert.equal(draws,2);assert.ok(!rgb(run('cv')).equals(before));
    assert.ok(rgb(run('cv')).equals(rgb(run('makeExportCanvas(0)'))));
  });
  test(file+' sparse print job counts only occupied pages and skips blank PNG',async()=>{
    const {run,part,context}=await setup(file);
    let downloads=0;
    Object.assign(context,{msg(){},downloadBlob(){downloads++;}});
    run(part('async function exportPNG(', 'function u16('));
    run('const last=records.pop();ensureRecords(6);records.push(last);pageIndex=1');
    assert.equal(run('occupiedPageIndices96().join()'),'0,2');
    await run('exportPNG()');
    assert.equal(downloads,0);
  });
}

test('individual frames, selective copy, undo and removal use photo identity',async()=>{
  const {run,context,part}=await setup('offline-test/index.html');
  Object.assign(context,{msg(){},confirm:()=>true,clearTimeout,draw(){},buildSlots(){},open(){},refreshMulti(){},
    scroll:{dataset:{}},refreshUI(){},setSelection(r){context.selectedPreviewRecord=r;}});
  run([part('let canvasOpen82=', 'function framePoint82('),part('function archiveBusy(', '\n'),
    part('function setMulti(on,', 'function refreshMulti(){'),part('function applySelected(){', '// V82: ensure visible routes'),
    part('function clearSlot(', 'function relayout('),part('function compactAndOrder(', 'function moveRecord(')
  ].join('\n'));
  run(`const [a,b,c]=records,selected=new Set(),effects=new Set(),checks=new Map(BATCH_EFFECTS107.map(e=>[e.key,true]));
    let multi=false,source107=null,targetMode107='selected',digitalMode=false;
    b.date='2000.01.01';b.zoom=1.7;b.frameTitle='keep';`);
  context.selectedPreviewRecord=run('a');
  assert.equal(run("changeFrame110(records,a,'frameStyle','diary')"),true);
  assert.equal(run("setSingleAppearance109(records,a,b,1,'frameStyle','label',false)"),false);
  assert.equal(run("changeFrame110(records,b,'borderColor','ivory',true)"),false);
  run("setMulti(true,true,['frame','border']);applySelected()");
  assert.equal(run('b.frameStyle'),'darkroom');
  run('selected.add(b);applySelected()');
  assert.equal(run('[b.frameStyle,b.borderColor,b.date,b.zoom,b.frameTitle,c.frameStyle].join()'),'diary,white,2000.01.01,1.7,keep,cinema');
  context.selectedPreviewRecord=run('b');
  run('travelPrint82(false)');
  assert.equal(run("b.frameStyle+','+b.borderColor"),'darkroom,cream');
  run('travelPrint82(true);removeCurrent110()');
  assert.equal(run('records[0]===a && records[1]===c && c.slot===1 && selectedPreviewRecord===c'),true);
  assert.equal(run('c.frameStyle'),'cinema');
});

for(const file of ['index.html','offline-test/index.html']){
  test(file+' multi-page PDF and ZIP retain nonempty pages and recover from export errors',async()=>{
    const {run,context,controls,part}=await setup(file),jobs=[],downloads=[],messages=[];
    const lock=[{disabled:true},{disabled:false}];
    Object.assign(context,{prepareFonts72:async()=>{},msg:t=>messages.push(t),recordPrintJob:kind=>jobs.push(kind),
      draw(){},$$:()=>lock,unsafePages:()=>[],mismatchedPages:()=>[],
      downloadBlob:(blob,name)=>downloads.push({blob,name}),navigator:{userAgent:'iPhone'}});
    Object.assign(controls,{'#outputPpi':{value:'300'},'#pdfEncoding':{value:'lossless'},'#qualityStatus':{}});
    run([part('const OUTPUT_PPIS=', 'const FILMS='),part('function checkNumbers(', 'function applySequence('),
      part('function startBatchExport(', 'const te=new TextEncoder();'),
      part('function zipUncompressed(', 'function bytesPart('),
      part('async function exportPDF(', 'async function openPrintPage(')
    ].join('\n'));
    run('const last=records.pop();ensureRecords(6);records.push(last);showOutputQuality()');
    assert.match(controls['#qualityStatus'].textContent,/3 张需插值/);
    assert.throws(()=>run('checkEncodedBudget98(128*1024*1024,1)'),/预算/);
    await run('exportPDF()');await run('exportZIP()');
    assert.equal(downloads.length,2,messages.join(' '));
    const pdf=Buffer.from(await downloads[0].blob.arrayBuffer()),zip=Buffer.from(await downloads[1].blob.arrayBuffer());
    assert.ok(pdf.includes('/Count 2 '));
    const xref=Number(pdf.subarray(-64).toString().match(/startxref\s+(\d+)/)[1]);
    assert.equal(pdf.subarray(xref,xref+4).toString(),'xref');
    assert.equal(zip.readUInt16LE(zip.length-12),3);
    assert.ok(zip.includes('sheet_001_300ppi.png')&&zip.includes('sheet_002_300ppi.png')&&!zip.includes('sheet_003_300ppi.png'));
    assert.equal(jobs.length,2);
    context.prepareFonts72=async()=>{throw Error('test-font-error');};
    await run('exportPDF()');
    assert.match(messages.at(-1),/test-font-error/);
    assert.equal(jobs.length,2);assert.equal(downloads.length,2);
    assert.equal(run('exportInProgress'),false);assert.deepEqual(lock.map(x=>x.disabled),[true,false]);
  });
  test(file+' horizontal and vertical corner guides respect all finished cards',()=>{
    const {run,context}=app(file);
    const bounds={top:0,left:0,bottom:300,right:300};
    const guides=run('buildCornerOnlyCutGuides');
    for(const gap of [1,1.5,2,4,6,12]){
      const cards=[{x:12,y:12,w:54,h:86},{x:66+gap,y:12,w:86,h:54},{x:12,y:98+gap,w:54,h:86}];
      const lines=guides(cards,bounds);
      assert.ok(lines.some(l=>l.vertical && l.lo===98.25 && l.hi===98+gap-.25));
      assert.ok(lines.some(l=>!l.vertical && l.lo===66.25 && l.hi===66+gap-.25));
      for(const {pos,lo,hi,vertical} of lines){
        assert.ok(hi>lo);
        for(const c of cards){
          const [x,y,w,h]=vertical?[c.x,c.y,c.w,c.h]:[c.y,c.x,c.h,c.w];
          if(pos>=x-.25 && pos<=x+w+.25)assert.ok(hi<=y-.25 || lo>=y+h+.25);
        }
      }
    }
  });
  test(file+' rotated page and calibration do not bring ink into the photos',async()=>{
    const {run,controls}=await setup(file);
    const cards=run('centeredCardsForPage(0)');
    for(const angle of [-2,2]){
      run('calibration={dx:1,dy:-1,scale:.98,angle:'+angle+'};exportPpi=300');
      controls['#cropMarks'].checked=true;const a=run('makeExportCanvas(0)');
      controls['#cropMarks'].checked=false;const b=run('makeExportCanvas(0)');
      const on=rgb(a),off=rgb(b), scale=300/25.4,cos=Math.cos(angle*Math.PI/180),sin=Math.sin(angle*Math.PI/180);
      let ink=0;
      for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
        const k=3*(y*a.width+x);
        if(on[k]===off[k] && on[k+1]===off[k+1] && on[k+2]===off[k+2])continue;
        ink++;
        const dx=(x+.5)/scale-91,dy=(y+.5)/scale-50;
        const u=90+(cos*dx+sin*dy)/.98,v=51+(-sin*dx+cos*dy)/.98;
        assert.ok(!cards.some(c=>u>=c.x&&u<=c.x+c.w&&v>=c.y&&v<=c.y+c.h));
      }
      assert.ok(ink>100);
    }
  });
}
