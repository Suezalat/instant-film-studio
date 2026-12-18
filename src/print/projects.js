function persistPrintJobs(){try{testStorage86.setItem(PRINT_JOBS_KEY,JSON.stringify(printJobs.slice(0,400)));return true;}catch(e){return false;}}
function recordPrintJob(format,singlePage=null){
 const rows=singlePage===null?records.filter(r=>r.file&&r.img):pageRecords(singlePage).filter(r=>r?.file&&r.img);
 const now=new Date();const job={id:'job-'+now.getTime().toString(36)+'-'+Math.floor(Math.random()*1e8).toString(36),createdAt:now.toISOString(),project:$('#projectName').value.trim()||'未命名项目',format,status:'pending',notes:'',ppi:exportPpi,pdfEncoding:format.startsWith('PDF')?exportEncoding:undefined,paper:`${dimStr(currentLayout.PW)} × ${dimStr(currentLayout.PH)} mm`,film:sizeSummary(rows),pages:singlePage===null?occupiedPageIndices96().length:1,photos:rows.length,numbers:[],names:rows.map(r=>r.file.name)};
 printJobs.unshift(job);printJobs=printJobs.slice(0,400);persistPrintJobs();refreshPrintJobs();
}
function refreshPrintJobs(){const box=$('#printJobList');if(!box)return;box.replaceChildren();if(!printJobs.length){box.textContent='尚无打印批次。';return;}
 printJobs.slice(0,100).forEach(job=>{
  const row=document.createElement('div');row.className='jobRow';const name=document.createElement('strong');
  const date=new Date(job.createdAt);name.textContent=`${Number.isNaN(+date)?job.createdAt:date.toLocaleString('zh-CN')} · ${job.format}`;
  const sub=document.createElement('small');sub.textContent=`${job.project||'未命名'} · ${job.paper||''}${job.ppi?' · '+job.ppi+' PPI':''} · ${job.pages||1} 页 / ${job.photos||0} 张 · ${job.numbers?.slice(0,5).join('、')||''}${(job.numbers?.length||0)>5?'…':''}`;
  const actions=document.createElement('div');actions.className='jobActions';const status=document.createElement('select');status.className='select';
  for(const [key,label] of [['pending','待打印'],['printed','已打印'],['reprint','需重印']]){const o=document.createElement('option');o.value=key;o.textContent=label;status.appendChild(o);} status.value=['pending','printed','reprint'].includes(job.status)?job.status:'pending';
  status.onchange=()=>{job.status=status.value;persistPrintJobs();};
  const note=document.createElement('input');note.className='textInput';note.maxLength=120;note.placeholder='批次备注 / 重印原因';note.value=job.notes||'';note.onchange=()=>{job.notes=note.value;persistPrintJobs();};
  const remove=document.createElement('button');remove.className='minor';remove.textContent='删除记录';remove.type='button';remove.onclick=()=>{if(!confirm('只删除这条打印批次记录，不会删除照片，确定？'))return;printJobs=printJobs.filter(j=>j.id!==job.id);persistPrintJobs();refreshPrintJobs();};
  actions.append(status,note,remove);row.append(name,sub,actions);box.appendChild(row);
 });
}
function compactAndOrder(arr){
 if(exportInProgress||isBatchImporting||isProjectWorking){msg('当前有操作正在进行，请结束后重新排序。');return;}
 const live=arr.filter(r=>r?.file),keep=Math.min(MAX_BATCH_PHOTOS,Math.max(currentLayout?.count||0,live.length));
 records=live; for(let i=0;i<records.length;i++)records[i].slot=i;
 ensureRecords(keep);pageIndex=Math.min(pageIndex,getPageCount()-1);refreshUI();
}
function moveRecord(from,to){const list=records.filter(r=>r.file);if(from===to||from<0||to<0||from>=list.length||to>=list.length)return;
 if(archiveBusy())return;
 const before=currentLayout?occupiedPageIndices96().length:0;
 const [item]=list.splice(from,1);list.splice(to,0,item);compactAndOrder(list);
 const after=currentLayout?occupiedPageIndices96().length:0;
 const paper=after?(before&&before!==after?` · 用纸 ${before} → ${after} 张`:` · 用纸 ${after} 张`):' · 请调整相纸设置';
 msg(`第 ${from+1} 张移至第 ${to+1} 位`+paper);
}
let dragRecordIndex=-1;
function refreshProjectGallery(){lastDupScan=null;renderDuplicates();const box=$('#projectOrderList');if(!box)return;box.replaceChildren();const items=records.filter(r=>r.file);
 if(!items.length){box.textContent='尚未导入照片。';return;}
 items.forEach((r,i)=>{
  const card=document.createElement('div');card.className='orderCard';card.draggable=true;card.title='拖动改变打印顺序';
  const im=document.createElement('img');im.src=r.url;im.alt=`第 ${i+1} 张照片`;im.loading='lazy';
  const name=document.createElement('div');name.className='orderTitle';name.textContent=`${String(i+1).padStart(2,'0')} · ${r.file.name}`;name.title=r.file.name;
  const sub=document.createElement('div');sub.className='orderSub';sub.textContent=`${r.date||''}`;
  const tools=document.createElement('div');tools.className='miniBtns';
  for(const [sym,dir] of [['↑',-1],['↓',1]]){const btn=document.createElement('button');btn.type='button';btn.className='minor';btn.textContent=sym;btn.title=dir<0?'前移一位':'后移一位';btn.disabled=(dir<0&&i===0)||(dir>0&&i===items.length-1);btn.onclick=()=>moveRecord(i,i+dir);tools.appendChild(btn);}
  const locate=document.createElement('button');locate.type='button';locate.className='minor';locate.textContent='编辑';locate.onclick=()=>{
   if(archiveBusy()||!records.includes(r)||!r.img)return;
   choosePreviewPhoto(r);
   canvasOpen82('frame');
  };tools.appendChild(locate);
  card.addEventListener('dragstart',e=>{dragRecordIndex=i;card.classList.add('dragging');if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(i));}});
  card.addEventListener('dragover',e=>{e.preventDefault();card.classList.add('drag-target');});
  card.addEventListener('dragleave',()=>card.classList.remove('drag-target'));
  card.addEventListener('drop',e=>{e.preventDefault();card.classList.remove('drag-target');if(dragRecordIndex>=0)moveRecord(dragRecordIndex,i);dragRecordIndex=-1;});
  card.addEventListener('dragend',()=>{dragRecordIndex=-1;card.classList.remove('dragging');});
  card.append(im,name,sub,tools);box.appendChild(card);
 });
}
function calculateVisualHash(img){try{
 const c=document.createElement('canvas');c.width=9;c.height=8;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,9,8);
 const p=g.getImageData(0,0,9,8).data;let bits=0n;
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const at=(y*9+x)*4,right=at+4;const leftLum=p[at]*299+p[at+1]*587+p[at+2]*114,rightLum=p[right]*299+p[right+1]*587+p[right+2]*114;bits=(bits<<1n)|(leftLum>rightLum?1n:0n);}
 return bits.toString(16).padStart(16,'0');
}catch(e){return '';}}
function bitDistance(a,b){if(!/^[0-9a-f]{16}$/i.test(a||'')||!/^[0-9a-f]{16}$/i.test(b||''))return 64;let n=BigInt('0x'+a)^BigInt('0x'+b),count=0;while(n){count++;n&=n-1n;}return count;}
function dupAnalysis(){const list=records.map((r,index)=>({...r,index})).filter(r=>r.file);
 const exact=[],near=[];
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const a=list[i],b=list[j];if(a.file.size===b.file.size&&a.exactHash&&a.exactHash===b.exactHash){exact.push({a:a.index,b:b.index});continue;}
  if(!a.visualHash||!b.visualHash||!a.img||!b.img)continue;
  const ra=a.img.naturalWidth/a.img.naturalHeight,rb=b.img.naturalWidth/b.img.naturalHeight;
  if(Math.abs(Math.log(ra/rb))>0.12)continue;
  const distance=bitDistance(a.visualHash,b.visualHash);if(distance<=6)near.push({a:a.index,b:b.index,distance});
 }
 return {exact,near};}
let lastDupScan=null;
function renderDuplicates(){const box=$('#duplicateResults');if(!box)return;box.replaceChildren();if(!lastDupScan){box.textContent='尚未扫描。相似照片不会自动删除。';return;}
 const {exact,near}=lastDupScan;
 const title=document.createElement('div');title.textContent=`检测到 ${exact.length} 对字节指纹相同、${near.length} 对视觉相似候选。`;title.className=exact.length||near.length?'':'projectGood';box.appendChild(title);
 for(const [type,rows] of [['相同文件（同尺寸+相同指纹）',exact],['疑似相似（需人工判断）',near]]){
  if(!rows.length)continue;const h=document.createElement('strong');h.textContent=type;h.style.display='block';h.style.marginTop='8px';box.appendChild(h);
  for(const item of rows.slice(0,50)){
   const a=records[item.a],b=records[item.b];if(!a?.file||!b?.file)continue;
   const row=document.createElement('div');row.className='dupRow';const descr=document.createElement('span');descr.textContent=`第 ${item.a+1} 张 ${a.file.name} ↔ 第 ${item.b+1} 张 ${b.file.name}${item.distance===undefined?'':` · 差异 ${item.distance}/64`}`;
   const btn=document.createElement('button');btn.type='button';btn.className='minor';btn.textContent='移除后者';btn.onclick=()=>{if(archiveBusy()||records[item.b]!==b||!confirm(`将第 ${item.b+1} 张从当前项目移除？原始照片文件不会被删除。`))return;rememberRemoval([item.b]);compactAndOrder(records.filter(r=>r.file));lastDupScan=dupAnalysis();renderDuplicates();msg('已移除项目中的照片副本；原文件未改动。');};
   row.append(descr,btn);box.appendChild(row);
  }
  if(rows.length>50){const more=document.createElement('div');more.textContent=`另有 ${rows.length-50} 对未展开，请分批检查。`;box.appendChild(more);}
 }
}
const PROJECT_SERIAL_FIELDS=['printSize','digitalEdit54','digitalFormat','digitalTheme','digitalTemplate','digitalTitle','digitalSubtitle','digitalFont','digitalHideNumber','digitalDoodles','digitalStickers','date','number','archive','showNumber','numberReplacement','stamp66','zoom','dx','dy','rotate','autoRotate','flipH','flipV','cardOrient','filmPreset','filmStrength','filmGrain','lutId','lutStrength','adjustments','captionMode','captionText','frameTitle','metaText','frameStyle','borderColor','fontStyle','takenAt','importOrder','fingerprint','exactHash','visualHash'];
let legacyOutput={digitalResolution:1,digitalMime54:"image/png",digitalQuality54:92};
// A mixed project must be rejected by older readers that would flatten its sizes.
function projectVersion(){return sizeCounts(records).size>1?55:54;}
function projectSettings(){const v=id=>$('#'+id).value;return {filmKey:projectVersion()===55?filmKey:sizeKeyOf(records.find(r=>r.file)),defaultSize:filmKey,...legacyOutput,archiveDefault,archiveBadgeDefault,archiveReplacementDefault,batchStamp66:cleanStamp66(batchStamp66),outputPpi:outputPpi(),pdfEncoding:pdfEncoding(),paperType:v('paperType'),customW:v('customW'),customH:v('customH'),cardOrientMode:v('cardOrientMode'),maxSlots:v('maxSlots'),gapMm:v('gapMm'),safeMargin:safetyMargin(),cutGapTarget:reserveSettings().gap,skewReserve:reserveSettings().angle,feedReserve:reserveSettings().shift,printerBorder:reserveSettings().border,cropMarks:$('#cropMarks').checked,cropStyle:v('cropStyle'),pageIndex,calibration:{...calibration},loadedLuts:loadedLuts.map(({id,name,size,data,domainMin,domainMax,favorite})=>({id,name,size,domainMin,domainMax,favorite:!!favorite,data:Array.from(data)}))};}
function projectFileName(){const name=($('#projectName').value.trim()||'Instant_Film_Project').replace(/[\\/<>:"|?*\x00-\x1f]/g,'_').slice(0,60);return `${name}_V${projectVersion()}.ifsproj`;}
async function exportProject(full){if(isProjectWorking||exportInProgress||isBatchImporting)return msg('请先完成当前操作。');
 isProjectWorking=true;const saveBtn=$('#saveProject');saveBtn.disabled=true;
 try{
  const files=[],list=[],loaded=records.map((r,index)=>({r,index})).filter(x=>x.r.file);
  if(!loaded.length)throw new Error('请先导入至少一张照片。');
  for(let k=0;k<loaded.length;k++){
   const {r,index}=loaded[k],metadata={slot:index,fileName:r.file.name,fileType:r.file.type,fileSize:r.file.size,lastModified:r.file.lastModified};
   for(const field of PROJECT_SERIAL_FIELDS)metadata[field]=r[field];
   if(full){metadata.imageEntry=`photos/${String(k+1).padStart(4,'0')}.bin`;files.push({name:metadata.imageEntry,data:new Uint8Array(await r.file.arrayBuffer())});}
   list.push(metadata);
   if(k%4===0){$('#projectStatus').textContent=`正在保存项目：${k+1}/${loaded.length} 张原图……`;await new Promise(resolve=>setTimeout(resolve,0));}
  }
  const manifest={kind:'InstantFilmStudioProject',version:projectVersion(),complete:Boolean(full),name:$('#projectName').value.trim()||'未命名项目',savedAt:new Date().toISOString(),settings:projectSettings(),photos:list,printJobs,ledger:{schema:5,highWater:ledger.highWater,entries:ledger.entries}};
  const json=JSON.stringify(manifest,null,2);
  if(full){files.unshift({name:'project.json',data:te.encode(json)});const zip=zipUncompressed(files);downloadBlob(zip,projectFileName());$('#projectStatus').textContent=`已保存完整项目：${loaded.length} 张照片，${(zip.size/1024/1024).toFixed(1)} MB。请妥善保管原图项目包。`;}
  else {downloadBlob(new Blob([json],{type:'application/json'}),projectFileName().replace('.ifsproj','.json'));$('#projectStatus').textContent='已导出编辑参数 JSON；不含照片原文件，不能独立恢复完整项目。';}
 }catch(e){$('#projectStatus').textContent='项目保存失败：'+e.message;msg('项目保存失败：'+e.message);}finally{isProjectWorking=false;saveBtn.disabled=false;}
}
function readProjectZip(buf){const bytes=new Uint8Array(buf),dv=new DataView(buf),entries=new Map(),decoder=new TextDecoder();let p=0;
 if(bytes.length<22||dv.getUint32(0,true)!==0x04034b50)throw new Error('不是有效的拾光印社项目包。');
 while(p+4<=bytes.length){const sig=dv.getUint32(p,true);if(sig===0x02014b50||sig===0x06054b50)break;if(sig!==0x04034b50)throw new Error('项目ZIP结构损坏。');
  if(p+30>bytes.length)throw new Error('ZIP头部不完整。');
  const flags=dv.getUint16(p+6,true),method=dv.getUint16(p+8,true),crc=dv.getUint32(p+14,true),compressed=dv.getUint32(p+18,true),uncompressed=dv.getUint32(p+22,true),nameLen=dv.getUint16(p+26,true),extra=dv.getUint16(p+28,true);
  if(flags&0x08||method!==0||compressed!==uncompressed)throw new Error('只支持程序自身保存的无压缩项目包。');
  const at=p+30+nameLen+extra,end=at+compressed;if(end>bytes.length)throw new Error('项目ZIP数据不完整。');
  const name=decoder.decode(bytes.subarray(p+30,p+30+nameLen));if(!/^project\.json$|^photos\/[0-9]{4}\.bin$/.test(name))throw new Error('项目包含非预期文件：'+name);
  if(entries.has(name))throw new Error('项目文件条目重复。');const data=bytes.subarray(at,end);
  if(crc32(data)!==crc)throw new Error('项目文件校验失败：'+name);
  entries.set(name,data);p=end;if(entries.size>MAX_BATCH_PHOTOS+1)throw new Error('项目文件数量超过上限。');
 }
 if(!entries.has('project.json'))throw new Error('项目缺少 project.json。');return entries;
}
function validateProjectManifest(m,entries){if(!m||m.kind!=='InstantFilmStudioProject'||![20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55].includes(m.version)||!m.complete||!m.settings||!Array.isArray(m.photos)||m.photos.length>MAX_BATCH_PHOTOS)throw new Error('项目版本或结构不受支持。');
 if(!['mini','square','wide','go','itype','sx70','zink20'].includes(m.settings.filmKey))throw new Error('相纸规格不受支持。');
 const seen=new Set();for(const p of m.photos){if(!Number.isInteger(p.slot)||p.slot<0||p.slot>=MAX_BATCH_PHOTOS||seen.has(p.slot))throw new Error('项目照片位无效或重复。');seen.add(p.slot);
 if((m.version===55||p.printSize!==undefined)&&(typeof p.printSize!=='string'||!Object.hasOwn(FILMS,p.printSize)))throw new Error('照片成品尺寸无效。');
 if(typeof p.imageEntry!=='string'||!entries.has(p.imageEntry)||entries.get(p.imageEntry).length===0)throw new Error('项目原图缺失：'+p.imageEntry);
 if(p.fileSize!==entries.get(p.imageEntry).length)throw new Error('原图尺寸校验失败：'+p.fileName);
 if(typeof p.fileName!=='string'||p.fileName.length>300||typeof p.fileType!=='string'||p.fileType.length>128)throw new Error('原图文件信息无效。');
 // V63: historical serial numbers no longer affect project validity.
 }
}
function hydrateRecord(metadata,file,img,url){const r=makeRecord(metadata.slot);r.file=file;r.img=img;r.url=url;
 for(const field of PROJECT_SERIAL_FIELDS)if(Object.prototype.hasOwnProperty.call(metadata,field))r[field]=metadata[field];
 r.zoom=Math.min(2.5,Math.max(1,Number(r.zoom)||1));r.dx=Math.min(1,Math.max(-1,Number(r.dx)||0));r.dy=Math.min(1,Math.max(-1,Number(r.dy)||0));
 r.rotate=[0,90,180,270].includes(Number(r.rotate))?Number(r.rotate):0;r.autoRotate=metadata.autoRotate===true;
 r.filmPreset=FILM_LOOKS[r.filmPreset]?r.filmPreset:'original';r.frameStyle=FRAME_STYLES[r.frameStyle]?r.frameStyle:'classic';r.borderColor=BORDER_COLORS[r.borderColor]?r.borderColor:'white';r.fontStyle=FONT_STYLES[r.fontStyle]?r.fontStyle:'auto';r.cardOrient=['auto','portrait','landscape'].includes(r.cardOrient)?r.cardOrient:'auto';
 r.stamp66=cleanStamp66(metadata.stamp66);r.archive=false;r.showNumber=false;r.numberReplacement=NUMBER_REPLACEMENTS[r.numberReplacement]?r.numberReplacement:'none';if(metadata.showNumber!==false&&metadata.archive!==false&&!TRAVEL_STAMPS64[metadata.numberReplacement])r.numberReplacement='none';
 r.filmStrength=Math.min(100,Math.max(0,Number(r.filmStrength)||0));r.filmGrain=Math.min(100,Math.max(0,Number(r.filmGrain)||0));r.lutStrength=Math.min(100,Math.max(0,Number(r.lutStrength??100)||0));r.lutId=String(r.lutId||'');r.adjustments=cleanGrade(r.adjustments);
 r.frameTitle=cleanFrameTitle103(r.frameTitle);r.captionText=String(r.captionText||'').slice(0,120);r.metaText=String(r.metaText||'').slice(0,120);r.takenAt=String(r.takenAt||'').slice(0,64);r.captionMode=['meta','film','title','none'].includes(r.captionMode)?r.captionMode:'meta';
 r._lutCanvas=null; r._lutSig='';
 sanitizeDigital(r);if(r.digitalEdit54)r.digitalEdit54=validateDigital54(r.digitalEdit54,r);return r;
}
async function decodeProjectPhoto(file){const url=URL.createObjectURL(file),img=new Image();try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('图片解码失败：'+file.name));img.src=url;});return{img,url};}catch(e){URL.revokeObjectURL(url);throw e;}}
async function importProject(file){if(isProjectWorking||exportInProgress||isBatchImporting)return msg('请先完成当前操作。');
 if(records.some(r=>r.file)&&!confirm('导入完整项目将替换当前工作区照片与编辑设置。请先保存当前项目，确定继续？'))return;
 isProjectWorking=true;const temp=[];
 try{
  if(file.size>950*1024*1024)throw new Error('项目超过950MB，请在电脑上拆分批次。');
  const entries=readProjectZip(await file.arrayBuffer()),manifest=JSON.parse(new TextDecoder().decode(entries.get('project.json')));validateProjectManifest(manifest,entries);
  if(manifest.version===28&&!confirm('V29 只保留亮度、冷暖、对比度、饱和度；V28 的其他专业调色、HSL、曲线和特效不会恢复。原项目文件不变。继续导入？'))return;
  const photos=manifest.photos.sort((a,b)=>a.slot-b.slot);
  for(let k=0;k<photos.length;k++){
   const md={...photos[k],printSize:photos[k].printSize??manifest.settings.filmKey},bytes=entries.get(md.imageEntry),raw=new File([bytes],md.fileName,{type:md.fileType||'image/jpeg',lastModified:md.lastModified||Date.now()});
   const {img,url}=await decodeProjectPhoto(raw);temp.push({metadata:md,r:hydrateRecord(md,raw,img,url)});
   if(k%4===0){$('#projectStatus').textContent=`正在恢复原照片：${k+1}/${photos.length} ……`;await new Promise(resolve=>setTimeout(resolve,0));}
  }
  // Commit only after all photos decode; do not destroy an earlier project on partial failure.
  lastRemoval=null;
  for(const r of records)if(r?.url)URL.revokeObjectURL(r.url);
  records=[];const needed=Math.max(0,...photos.map(x=>x.slot+1));ensureRecords(needed);
  for(const item of temp)records[item.metadata.slot]=item.r;
  importOrdinal=Math.max(importOrdinal,...temp.map(x=>Number(x.r.importOrder)||0),0);
  const settings=manifest.settings;
  filmKey=typeof settings.defaultSize==='string'&&Object.hasOwn(FILMS,settings.defaultSize)?settings.defaultSize:settings.filmKey;batchStamp66=cleanStamp66(settings.batchStamp66);pendingStamp66=cleanStamp66(batchStamp66);archiveDefault=false;archiveBadgeDefault=false;archiveReplacementDefault=Object.hasOwn(NUMBER_REPLACEMENTS,settings.archiveReplacementDefault)?settings.archiveReplacementDefault:'none';if(settings.archiveBadgeDefault!==false&&settings.archiveDefault!==false&&!TRAVEL_STAMPS64[settings.archiveReplacementDefault])archiveReplacementDefault='none';syncArchiveControls();
  legacyOutput={digitalResolution:settings.digitalResolution==='source'?'source':Number(settings.digitalResolution)===2?2:1,digitalMime54:settings.digitalMime54==='image/jpeg'?'image/jpeg':'image/png',digitalQuality54:dClamp(settings.digitalQuality54,60,100,92)};
  $('#outputPpi').value=String(OUTPUT_PPIS.includes(Number(settings.outputPpi))?Number(settings.outputPpi):600);$('#pdfEncoding').value=settings.pdfEncoding==='jpeg'?'jpeg':'lossless';
  loadedLuts=mergeLuts((Array.isArray(settings.loadedLuts)?settings.loadedLuts:[]).slice(0,24).map(restoreLut).filter(Boolean),loadedLuts.filter(x=>x.favorite)); lutRevision++; clearLutCache(); refreshLutLibrary();
  for(const [id,value] of Object.entries({paperType:settings.paperType,customW:settings.customW,customH:settings.customH,cardOrientMode:settings.cardOrientMode,maxSlots:settings.maxSlots,gapMm:settings.gapMm,safeMargin:settings.safeMargin??6.5,cutGapTarget:settings.cutGapTarget??6,skewReserve:settings.skewReserve??1,feedReserve:settings.feedReserve??1,printerBorder:settings.printerBorder??2})){
   const el=$('#'+id);if(!el||value===undefined)continue;el.value=String(value);
  }
  $('#customPaperBox').style.display=$('#paperType').value==='custom'?'grid':'none';$('#cropMarks').checked=Boolean(settings.cropMarks);
  $('#cropStyle').value=settings.cropStyle==='corners'?'corners':'full';
  if(settings.calibration&&Number.isFinite(Number(settings.calibration.scale))){calibration={scale:Math.max(.95,Math.min(1.05,Number(settings.calibration.scale))),dx:Math.max(-10,Math.min(10,Number(settings.calibration.dx)||0)),dy:Math.max(-10,Math.min(10,Number(settings.calibration.dy)||0)),angle:Math.max(-3,Math.min(3,Number(settings.calibration.angle)||0))};showCalibration();}
  $('#projectName').value=String(manifest.name||'恢复的项目').slice(0,64);
  // Merge job log by identifier. The existing log is not overwritten.
  if(Array.isArray(manifest.printJobs)){
   const ids=new Set(printJobs.map(j=>j.id));for(const j of manifest.printJobs.slice(0,400))if(j?.id&&!ids.has(j.id)){printJobs.push(j);ids.add(j.id);}
   printJobs.sort((a,b)=>(Date.parse(b?.createdAt)||0)-(Date.parse(a?.createdAt)||0));
   printJobs=printJobs.slice(0,400);persistPrintJobs();
  }
  let merged=0,conflicts=0;
  if($('#mergeProjectLedger').checked&&Array.isArray(manifest.ledger?.entries)){
   for(const entry of manifest.ledger.entries){if(!entry||typeof entry.key!=='string'||typeof entry.fingerprint!=='string')continue;
    const old=ledger.entries.find(x=>x.key===entry.key||x.fingerprint===entry.fingerprint);
    if(old){if(old.key!==entry.key||old.fingerprint!==entry.fingerprint)conflicts++;continue;}
    ledger.entries.push(entry);merged++;
   }
   ledger.highWater=Math.max(ledger.highWater,Number(manifest.ledger.highWater)||0);persistLedger();
  }
  setSelection(null);
  currentLayout=chooseLayout();pageIndex=Math.max(0,Math.min(getPageCount()-1,Number(settings.pageIndex)||0));refreshUI();
  lastDupScan=null;renderDuplicates();
  $('#projectStatus').textContent=`已恢复「${$('#projectName').value}」：${temp.length} 张原始照片，${getPageCount()} 页；编号历史合并 ${merged} 条${conflicts?`，跳过 ${conflicts} 条冲突记录`:''}。`;
  msg('完整项目已恢复。照片、滤镜、排版和裁切参数已还原。');return true;
 }catch(e){
  // Pending URLs are ours. Committed URLs belong to the live records.
  for(const item of temp)if(!records.includes(item.r))URL.revokeObjectURL(item.r.url);
  $('#projectStatus').textContent='恢复失败：'+e.message;msg('项目恢复失败：'+e.message);}finally{
  isProjectWorking=false;
  syncUnified();
  renderSharedEditor();
 }
}
function orderValue(r,method){switch(method){case 'capture':return r.takenAt||r.date||new Date(r.file.lastModified).toISOString();case 'name':return r.file.name;case 'number':return parseNumber(r.number)?.base||0;case 'import':return Number(r.importOrder)||0;default:return r.file.name;}}
$('#saveProject').onclick=()=>exportProject(true);
$('#saveProjectSettings').onclick=()=>exportProject(false);
$('#projectImport').onchange=async e=>{const f=e.target.files?.[0];if(f)await importProject(f);e.target.value='';};
$('#sortPhotos').onclick=()=>{const method=$('#sortMethod').value,dir=$('#sortDirection').value==='desc'?-1:1;const list=records.filter(r=>r.file);list.sort((a,b)=>{const av=orderValue(a,method),bv=orderValue(b,method);return dir*(typeof av==='number'&&typeof bv==='number'?av-bv:String(av).localeCompare(String(bv),'zh-CN',{numeric:true}));});compactAndOrder(list);msg(`已按「${$('#sortMethod').selectedOptions[0].textContent}」排序。`);};
$('#reversePhotos').onclick=()=>{compactAndOrder(records.filter(r=>r.file).reverse());msg('已反转全部照片顺序。');};
$('#scanDuplicates').onclick=()=>{lastDupScan=dupAnalysis();renderDuplicates();msg('重复照片检查完成；视觉相似仅供参考。');};
$('#removeExactDuplicates').onclick=()=>{
 if(archiveBusy())return;
 const {exact}=dupAnalysis();if(!exact.length)return msg('当前没有检测到同指纹的文件副本。');
 const remove=new Set(exact.map(x=>x.b));if(!confirm(`将从当前项目移除 ${remove.size} 张相同文件副本，保留较早出现的照片。原始照片文件不会被删除。确定？`))return;
 const kept=records.filter((r,i)=>r.file&&!remove.has(i));rememberRemoval([...remove]);
 compactAndOrder(kept);lastDupScan=dupAnalysis();renderDuplicates();msg(`已从当前项目移除 ${remove.size} 张副本；原文件未删除。`);
};
$('#exportJobs').onclick=()=>downloadBlob(new Blob([JSON.stringify({version:20,exportedAt:new Date().toISOString(),jobs:printJobs},null,2)],{type:'application/json'}),'instant_film_v20_print_jobs.json');
$('#clearJobs').onclick=()=>{if(!printJobs.length||!confirm(`确定清空本机 ${printJobs.length} 条打印批次记录？不会删除照片。`))return;printJobs=[];persistPrintJobs();refreshPrintJobs();msg('本机打印批次记录已清空。');};
