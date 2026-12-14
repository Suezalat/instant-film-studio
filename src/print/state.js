const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const testStorage86={getItem:k=>localStorage.getItem('ifs-offline-test:'+k),setItem:(k,v)=>localStorage.setItem('ifs-offline-test:'+k,v)};
let cv=$('#paper'),ctx=cv.getContext('2d',{alpha:false}),renderPpi=300;
const PX=mm=>mm*renderPpi/25.4;
// V87–V91: determine the layout from available CSS pixels, not device model.
function chooseLayout91(w,h,keyboard=false){
 if(w<600||h<250&&w<760)return 'stack';
 if(w<1024||h<500||keyboard)return 'split';
 return w<1440?'rail':'desktop';
}
function fitCanvas91(w,h,angle,aw,ah,pad={x:0,y:0}){
 w=Math.max(1,w);h=Math.max(1,h);
 const q=((angle%180)+180)%180!==0,rw=q?h:w,rh=q?w:h;
 return Math.min(Math.max(1,aw-pad.x)/rw,Math.max(1,ah-pad.y)/rh);
}
// V108: mobile preview allocation in CSS pixels; never modify print geometry.
function previewAllocation108(w,h,tool,keyboard=false){
 if(keyboard)return h<420?36:40;
 if(tool==='copy'||tool==='batch'||tool==='more'||tool==='all')return h<540?42:48;
 if(tool==='output')return h<540?48:51;
 if(['filter','frame','stamp','font','text'].includes(tool))return h<600?48:h<760?51:55;
 return h<540?56:h<700?59:64;
}
function previewLongEdge108(w,h,dpr){return Math.round(Math.max(720,Math.min(1440,Math.max(w,h)*Math.min(2,Math.max(1,dpr||1)))));}
function previewFit108(w,h,angle,aw,ah,pad,zoom){const q=((angle%180)+180)%180!==0,rw=q?h:w,rh=q?w:h,sc=fitCanvas91(w,h,angle,aw,ah,pad)*zoom/100;return {sc,rw:rw*sc,rh:rh*sc,w:w*sc,h:h*sc};}
function stagePadding91(el){const c=getComputedStyle(el),n=k=>parseFloat(c[k])||0;return {x:n('paddingLeft')+n('paddingRight')+2,y:n('paddingTop')+n('paddingBottom')+2};}

const OUTPUT_PPIS=[300,450,600,720,1200];
function outputPpi(){const v=Number($('#outputPpi').value);return OUTPUT_PPIS.includes(v)?v:600;}
function pdfEncoding(){return $('#pdfEncoding').value==='jpeg'?'jpeg':'lossless';}
function pixelSpec(L,ppi){return {width:Math.round(L.PW*ppi/25.4),height:Math.round(L.PH*ppi/25.4)};}
function pixelLimit(){return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1)?16000000:48000000;}
function outputFits(L,ppi){const {width,height}=pixelSpec(L,ppi);return width*height<=pixelLimit()&&Math.max(width,height)<=16384;}
// Match coverImage: use the actual photo opening after card placement, rotation and crop.
function effectiveSourcePpi(r,mode,f,scale){
 const native=mode===f.native,w=native?f.imgW:f.imgH,h=native?f.imgH:f.imgW;
 const quarter=effectivePhotoRotation(r,w,h,mode)%180!==0;
 const {naturalWidth:iw,naturalHeight:ih}=r.img;
 return Math.min((quarter?ih:iw)/w,(quarter?iw:ih)/h)*25.4/(r.zoom*scale);
}
function showOutputQuality(){
 const el=$('#qualityStatus'),L=currentLayout;
 if(!L){el.textContent='请选择有效纸张。';return;}
 const p=outputPpi(),{width,height}=pixelSpec(L,p),low=[],live=records.filter(r=>r.file);
 let number=0;
 for(const page of occupiedPageIndices96()){
  const cards=cardsForPage(page);
  pageRecords(page).forEach((r,i)=>{
   if(!r?.img)return;
   number=live.indexOf(r)+1;
   if(!cards[i])return;
   const ppi=effectiveSourcePpi(r,cards[i].mode,filmOf(r),calibration.scale||1);
   if(ppi<p)low.push({number,ppi});
  });
 }
 const notes=[`${width} × ${height} px · ${p} PPI · 每页 ${(width*height/1e6).toFixed(1)} MP`];
 if(low.length){
  const worst=low.reduce((a,b)=>a.ppi<=b.ppi?a:b);
  notes.push(`${low.length} 张需插值，第 ${worst.number} 张最低，约 ${Math.floor(worst.ppi)} PPI。可减小裁切放大倍数或换用更高分辨率的原图。`);
 }
 if(!outputFits(L,p))notes.push('超出本机画布限制，请降低输出分辨率。');
 if(pdfEncoding()==='lossless'&&typeof CompressionStream==='undefined')notes.push('当前浏览器不支持无损 PDF，请选择 JPEG 或 PNG。');
 el.textContent=notes.join(' ');
}

const FILMS={
  mini:{name:'instax mini', maker:'Fujifilm', w:54, h:86, imgW:46, imgH:62, photoX:4, photoY:8, native:'portrait', note:'经典 mini 规格'},
  square:{name:'instax SQUARE', maker:'Fujifilm', w:72, h:86, imgW:62, imgH:62, photoX:5, photoY:8, native:'portrait', note:'方形画面'},
  wide:{name:'instax WIDE', maker:'Fujifilm', w:108, h:85, imgW:99, imgH:62, photoX:4.5, photoY:7, native:'landscape', note:'宽幅画面'},
  go:{name:'Polaroid Go', maker:'Polaroid', w:53.9, h:66.6, imgW:47, imgH:46, photoX:3.45, photoY:4.2, native:'portrait', note:'小型方画幅'},
  itype:{name:'Polaroid i-Type / 600', maker:'Polaroid', w:88.47, h:107.52, imgW:76.8, imgH:78.94, photoX:5.835, photoY:7.4, native:'portrait', note:'经典大尺寸'},
  sx70:{name:'Polaroid SX-70', maker:'Polaroid', w:88.9, h:107.95, imgW:79, imgH:79, photoX:4.95, photoY:7, native:'portrait', note:'经典正方画面'},
  zink20:{name:'ZINK 2×3', maker:'ZINK', w:50.8, h:76.2, imgW:50.8, imgH:76.2, photoX:0, photoY:0, native:'portrait', note:'无边框贴纸相纸（不印日期、参数及印戳）'},
};
const PAPERS={
  '3r':{name:'3R / 3.5×5', wide:127, short:89},
  '4r':{name:'4R / 4×6（6寸）', wide:152.4, short:101.6},
  '5r':{name:'5R / 5×7', wide:177.8, short:127},
  '6r':{name:'6R / 6×8', wide:203.2, short:152.4},
  '8r':{name:'8R / 8×10', wide:254, short:203.2},
  'a5':{name:'A5', wide:210, short:148},
  'a4':{name:'A4', wide:297, short:210},
  'letter':{name:'US Letter', wide:279.4, short:215.9},
  'legal':{name:'US Legal', wide:355.6, short:215.9}
};
const LEDGER_KEY='instant_film_v5_ledger'; // Keep previous key for version continuity
const MAX_RENDER_SLOTS=60;
const MAX_BATCH_PHOTOS=240;
const PRINT_CALIBRATION_KEY='instant_film_v19_print_calibration';
const PRINT_JOBS_KEY='instant_film_v20_print_jobs';
let printJobs=(function(){try{const x=JSON.parse(testStorage86.getItem(PRINT_JOBS_KEY)||'[]');return Array.isArray(x)?x.slice(0,400):[];}catch(e){return[];}})();
let importOrdinal=0;
let isProjectWorking=false;
let pageIndex=0;
let isBatchImporting=false;
let exportInProgress=false;
let calibration=(function(){try{const p=JSON.parse(testStorage86.getItem(PRINT_CALIBRATION_KEY)||'null');return{scale:Math.max(.95,Math.min(1.05,Number(p?.scale)||1)),dx:Math.max(-10,Math.min(10,Number(p?.dx)||0)),dy:Math.max(-10,Math.min(10,Number(p?.dy)||0)),angle:Math.max(-3,Math.min(3,Number(p?.angle)||0))};}catch(e){return{scale:1,dx:0,dy:0,angle:0};}})();
function persistCalibration(){try{testStorage86.setItem(PRINT_CALIBRATION_KEY,JSON.stringify(calibration));}catch(e){}}
function locationOf(r){
 if(currentLayout?.locations)return currentLayout.locations.get(r);
 const index=records.indexOf(r),cap=getPageCapacity();
 return cap&&index>=0?{p:Math.floor(index/cap),j:index%cap}:null;
}
function getPageCapacity(){return currentLayout?.count||0;}
function maxLoadedSlot(){for(let i=records.length-1;i>=0;i--)if(records[i]?.file)return i+1;return 0;}
function getPageCount(){if(currentLayout?.sheets)return currentLayout.sheets.length;const n=getPageCapacity();return n?Math.max(1,Math.ceil(maxLoadedSlot()/n)):1;}
function pageRecords(n){if(currentLayout?.sheets)return currentLayout.sheets[n]?.records||[];const cap=getPageCapacity();return cap?records.slice(n*cap,(n+1)*cap):[];}
function occupiedPageIndices96(){return Array.from({length:getPageCount()},(_,i)=>i).filter(i=>pageRecords(i).some(r=>r?.file));}
function ensureCurrentPageRecords(){if(currentLayout?.sheets)return;const cap=getPageCapacity();if(cap)ensureRecords(Math.min(MAX_BATCH_PHOTOS, (pageIndex+1)*cap));}
function setPage(n){if(archiveBusy())return;pageIndex=Math.max(0,Math.min(getPageCount()-1,Number(n)||0));ensureCurrentPageRecords();setSelection(pageRecords(pageIndex).find(r=>r?.img)||null);buildSlots();draw();}
function updatePageNavigation(){const n=getPageCount();pageIndex=Math.min(n-1,Math.max(0,pageIndex));$('#pageIndicator').textContent=`第 ${pageIndex+1} / ${n} 页`;
$('#prevPage').disabled=pageIndex===0;$('#nextPage').disabled=pageIndex>=n-1;
$('#batchOverview').textContent=`已导入 ${records.filter(r=>r.file).length} 张 · ${currentLayout?sheetSummary(currentLayout):"待调整"} · 共 ${n} 页（最大批次 ${MAX_BATCH_PHOTOS} 张）`;}

let filmKey='mini';
let records=[];
let currentLayout=null;
function msg(t){$('#message').textContent=t||'';const q=$('#quickNotice');if(q)q.textContent=t||'';}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function film(){ return FILMS[filmKey]; }
function sizeKeyOf(r){return Object.hasOwn(FILMS,r?.printSize)?r.printSize:filmKey;}
function filmOf(r){return FILMS[sizeKeyOf(r)];}
const PRINT_LABELS={mini:'Mini',square:'Square',wide:'Wide',go:'Go',itype:'i-Type',sx70:'SX-70',zink20:'ZINK'};
function sizeCounts(list){
 const counts=new Map();
 for(const r of list)if(r?.file){
  const key=sizeKeyOf(r);
  counts.set(key,(counts.get(key)||0)+1);
 }
 return counts;
}
function sizeSummary(list){
 return Array.from(sizeCounts(list),([k,n])=>PRINT_LABELS[k]+' × '+n).join(' · ');
}
function sheetSummary(L){
 return L.sheets?'本页 '+pageRecords(pageIndex).length+' 张':'每页最多 '+L.count+' 张';
}
function dimStr(v){ return Number(v.toFixed(2)).toString(); }
function safeDate(d){ if(!(d instanceof Date)||Number.isNaN(+d)) return '----.--.--'; return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`; }
function parseNumber(str){ const m=String(str??'').trim().match(/^(?:No\.?\s*)?0*(\d{1,7})([a-zA-Z]?)$/i); if(!m) return null; const base=Number(m[1]); if(base<1||base>9999999) return null; const suffix=(m[2]||'').toUpperCase(); return {base,suffix,key:String(base)+suffix,label:'No.'+String(base).padStart(3,'0')+suffix}; }
function displayKey(key){ return parseNumber(key)?.label || '—'; }
function freshLedger(){ return {schema:5, highWater:0, entries:[]}; }
function readLedger(){ try{ const raw=testStorage86.getItem(LEDGER_KEY)||testStorage86.getItem('instax_AC_autonumber_ledger_v3'); if(!raw) return freshLedger(); const obj=JSON.parse(raw); if(!obj || !Array.isArray(obj.entries)) return freshLedger(); return {schema:5, highWater:Math.max(0, Number(obj.highWater)||0), entries:obj.entries.filter(x=>x && typeof x.fingerprint==='string' && typeof x.key==='string')}; }catch(e){ return freshLedger(); } }
let ledger=readLedger();
function persistLedger(){ try{ testStorage86.setItem(LEDGER_KEY, JSON.stringify(ledger)); return true; }catch(e){ return false; } }
function nextBase(){ return Math.max(ledger.highWater, ...ledger.entries.map(x=>parseNumber(x.key)?.base||0), 0)+1; }
function keyInLedger(key, ignoreFingerprint=''){ return ledger.entries.some(x=>x.key===key && x.fingerprint!==ignoreFingerprint); }
function nextOpenBase(start=nextBase(), omitIndex=-1){ let n=Math.max(1,start); for(let k=0;k<100000;k++,n++){ const key=String(n); const usedCurrent=records.some((r,idx)=>idx!==omitIndex && r.file && r.archive!==false && parseNumber(r.number)?.key===key); if(!usedCurrent && !keyInLedger(key)) return n; } return n; }
