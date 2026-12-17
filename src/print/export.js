function downloadBlob(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },60000); }
const CRC32_TABLE=(()=>{const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);table[n]=c>>>0;}return table;})();
function crc32(data){let crc=0xffffffff;for(let i=0;i<data.length;i++)crc=(crc>>>8)^CRC32_TABLE[(crc^data[i])&255];return(crc^0xffffffff)>>>0;}
async function pngWithPpi(blob,ppi){
 const src=new Uint8Array(await blob.arrayBuffer()),chunk=new Uint8Array(21),dv=new DataView(chunk.buffer),view=new DataView(src.buffer);
 const ppm=Math.round(ppi/0.0254);dv.setUint32(0,9);chunk.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);chunk[16]=1;dv.setUint32(17,crc32(chunk.subarray(4,17)));
 const parts=[src.subarray(0,8)];let pos=8;
 while(pos+12<=src.length){const len=view.getUint32(pos),end=pos+12+len;if(end>src.length)throw new Error('PNG 数据不完整');const type=String.fromCharCode(...src.subarray(pos+4,pos+8));if(type!=='pHYs')parts.push(src.subarray(pos,end));if(type==='IHDR')parts.push(chunk);pos=end;}
 return new Blob(parts,{type:'image/png'});
}
function checkEncodedBudget98(total,bytes){const next=total+bytes,limit=pixelLimit()<=16000000?128*1024*1024:512*1024*1024;if(!Number.isSafeInteger(next)||next>limit)throw Error('批量编码数据超过本机保守内存预算，请降低 PPI 或拆分批次。');return next;}
function reportExportError(e){msg('导出失败：'+(e?.message||String(e)));}
function printName(stem,suffix){return `Instant_Film_${sizeCounts(records).size>1?"mixed":sizeKeyOf(records.find(r=>r.file))}_${$('#paperType').value}_${stem}.${suffix}`;}
let exportPpi=600,exportEncoding='lossless',lockedControls=[];
function makeExportCanvas(pageNo){
 const originalCv=cv,originalCtx=ctx,originalPpi=renderPpi,canvas=document.createElement('canvas');
 try{cv=canvas;ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw new Error('无法创建高分辨率画布');renderPpi=exportPpi;renderCanvas(true,pageNo);return canvas;}
 catch(e){canvas.width=canvas.height=1;throw e;}
 finally{cv=originalCv;ctx=originalCtx;renderPpi=originalPpi;}
}
function canvasBlob(c,type='image/png',quality){return new Promise((resolve,reject)=>{c.toBlob(b=>b?resolve(b):reject(new Error('无法编码打印页，请降低 PPI 或拆分批次。')),type,quality);});}
async function pageBlob(pageNo){const c=makeExportCanvas(pageNo);try{return await pngWithPpi(await canvasBlob(c),exportPpi);}finally{c.width=c.height=1;}}
async function pdfImage(pageNo){const c=makeExportCanvas(pageNo),width=c.width,height=c.height;try{
 if(exportEncoding==='jpeg')return {bytes:new Uint8Array(await (await canvasBlob(c,'image/jpeg',1)).arrayBuffer()),width,height,filter:'DCTDecode'};
 // RGB rows compressed without JPEG loss. Process bands rather than allocate a full RGBA copy.
 const cs=new CompressionStream('deflate'),writer=cs.writable.getWriter(),result=new Response(cs.readable).arrayBuffer(),g=c.getContext('2d');
 const consume=result.catch(()=>{});try{for(let y=0;y<height;y+=32){const n=Math.min(32,height-y),rgba=g.getImageData(0,y,width,n).data,rgb=new Uint8Array(width*n*3);for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}await writer.write(rgb);}await writer.close();return {bytes:new Uint8Array(await result),width,height,filter:'FlateDecode'};}catch(e){await writer.abort(e).catch(()=>{});await consume;throw e;}
 }finally{c.width=c.height=1;}}
function startBatchExport(requirePdf=false){if(exportInProgress||isBatchImporting||isProjectWorking){msg('请先完成当前操作。');return false;}if(!currentLayout){msg('纸张配置无效，请调整纸型。');return false;}
 const v=checkNumbers();if(unsafePages().length){msg('部分页面超出纸面，请先调整安全边距或打印微调。');return false;}if(!v.ok){msg('照片数据校验失败。');return false;}if(mismatchedPages().length){msg('固定照片方向无法满足，请调整排版方向。');return false;}if(records.some(r=>r.file&&!r.img)){msg('部分照片尚未解码，请重新导入或转换为 JPEG。');return false;}if(!records.some(r=>r.file)){msg('请先导入照片。');return false;}
 exportPpi=outputPpi();exportEncoding=pdfEncoding();if(!outputFits(currentLayout,exportPpi)){msg('当前纸型与 PPI 超出本机保守画布限制，请降低 PPI。');return false;}if(requirePdf&&exportEncoding==='lossless'&&typeof CompressionStream==='undefined'){msg('此浏览器不支持无损 PDF 压缩，请选择高质量 JPEG 或 PNG。');return false;}
 exportInProgress=true;try{draw();lockedControls=$$('input,select,button').map(el=>[el,el.disabled]);lockedControls.forEach(([el])=>el.disabled=true);return true;}catch(e){lockedControls.forEach(([el,disabled])=>el.disabled=disabled);lockedControls=[];exportInProgress=false;try{draw();}catch(_){}reportExportError(e);return false;}}
function finishBatchExport(){lockedControls.forEach(([el,disabled])=>el.disabled=disabled);lockedControls=[];exportInProgress=false;try{draw();}catch(e){reportExportError(e);}}
async function exportPNG(){
 if(!pageRecords(pageIndex).some(r=>r?.img)){msg('当前页没有照片，无法导出。');return;}
 if(!startBatchExport())return;
 try{ await prepareFonts72(records);const b=await pageBlob(pageIndex);downloadBlob(b,printName(`page_${String(pageIndex+1).padStart(3,'0')}_${exportPpi}ppi`,'png'));
 registerBatch('page');recordPrintJob('PNG单页',pageIndex);msg(`第 ${pageIndex+1} 页PNG导出完成（${exportPpi} PPI）。`);
 }catch(e){reportExportError(e);}finally{finishBatchExport();}
}
function u16(v){const b=new Uint8Array(2),d=new DataView(b.buffer);d.setUint16(0,v,true);return b;}
function u32(v){const b=new Uint8Array(4),d=new DataView(b.buffer);d.setUint32(0,v>>>0,true);return b;}
const te=new TextEncoder();
function zipUncompressed(files){
 const parts=[],central=[];let offset=0;
 const push=(arr,x)=>{arr.push(x);};
 const lengthOf=a=>a.reduce((n,x)=>n+x.byteLength,0);
 for(const entry of files){
  const name=te.encode(entry.name),body=entry.data,crc=crc32(body);if(body.byteLength>0xffffffff)throw new Error('单个PNG超过ZIP文件大小限制。');
  const local=[u32(0x04034b50),u16(20),u16(0x800),u16(0),u16(0),u16(0),u32(crc),u32(body.length),u32(body.length),u16(name.length),u16(0),name,body];
  const center=[u32(0x02014b50),u16(20),u16(20),u16(0x800),u16(0),u16(0),u16(0),u32(crc),u32(body.length),u32(body.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name];
  offset+=lengthOf(local);if(offset>0xffffffff)throw new Error('ZIP文件太大，请拆分批次。');
  parts.push(...local);central.push(...center);
 }
 const centralStart=offset,centralLen=lengthOf(central);if(centralStart+centralLen>0xffffffff)throw new Error('ZIP超过4GB限制。');
 const tail=[u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(centralLen),u32(centralStart),u16(0)];
 return new Blob([...parts,...central,...tail],{type:'application/zip'});
}
async function exportZIP(){
 if(!startBatchExport())return;
 try{
  await prepareFonts72(records);const files=[],indices=occupiedPageIndices96(),pages=indices.length,L=currentLayout;let encoded=0;
  for(const [index,pg] of indices.entries()){
   const b=await pageBlob(pg),arr=new Uint8Array(await b.arrayBuffer());
   encoded=checkEncodedBudget98(encoded,arr.byteLength);files.push({name:`sheet_${String(index+1).padStart(3,'0')}_${exportPpi}ppi.png`,data:arr});
   msg(`正在生成批量PNG：${index+1} / ${pages} 页`);
  }
  const note=`拾光印社 (Instant Film Studio)\nPaper: ${dimStr(L.PW)} x ${dimStr(L.PH)} mm\nResolution: ${exportPpi} PPI\nSheets: ${pages}\nCalibration scale: ${(calibration.scale*100).toFixed(3)}%\nCalibration offset X,Y: ${calibration.dx}, ${calibration.dy}\nRotation: ${calibration.angle||0} deg\nPrint at 100% actual size. Disable fit-to-page and borderless enlargement.\n`;
  files.push({name:'README.txt',data:te.encode(note)});
  downloadBlob(zipUncompressed(files),printName(`${pages}_pages_${exportPpi}ppi`,'zip'));
  registerBatch();recordPrintJob('ZIP整批PNG');msg(`整批 ${pages} 页PNG已打包为ZIP。`);
 }catch(e){reportExportError(e);}finally{finishBatchExport();}
}
function bytesPart(x){return typeof x==='string'?te.encode(x):x;}
function createMultiPagePDF(pages,L){
 // Offline PDF 1.4. Each PDF page is precisely sized to the selected paper dimensions.
 const parts=[],offsets=[0];let size=0;
 const append=v=>{const b=bytesPart(v);parts.push(b);size+=b.byteLength;};
 const obj=(number,content)=>{offsets[number]=size;append(`${number} 0 obj\n`);content();append('\nendobj\n');};
 append('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
 const total=pages.length,kids=pages.map((_,i)=>`${3+i*3} 0 R`).join(' ');
 obj(1,()=>append('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>append(`<< /Type /Pages /Count ${total} /Kids [ ${kids} ] >>`));
 const wpt=(L.PW*72/25.4).toFixed(5),hpt=(L.PH*72/25.4).toFixed(5);
 for(let i=0;i<total;i++){
  const image=pages[i],pageId=3+i*3,contentId=pageId+1,imageId=pageId+2;
  obj(pageId,()=>append(`<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${wpt} ${hpt} ] /Resources << /ProcSet [ /PDF /ImageC ] /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`));
  const content=te.encode(`q\n${wpt} 0 0 ${hpt} 0 0 cm\n/Im0 Do\nQ\n`);
  obj(contentId,()=>{append(`<< /Length ${content.length} >>\nstream\n`);append(content);append('endstream');});
  obj(imageId,()=>{append(`<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /${image.filter==='FlateDecode'?'FlateDecode':'DCTDecode'} /Length ${image.bytes.length} >>\nstream\n`);append(image.bytes);append('\nendstream');});
 }
 const xrefStart=size,maxObj=2+3*total;
 append(`xref\n0 ${maxObj+1}\n0000000000 65535 f \n`);
 for(let i=1;i<=maxObj;i++)append(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 append(`trailer\n<< /Size ${maxObj+1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'});
}
async function exportPDF(singlePage=null){
 const single=singlePage!==null;
 if(single&&(!Number.isInteger(singlePage)||singlePage<0||singlePage>=getPageCount()||
  !pageRecords(singlePage).some(r=>r?.img)))return msg('此页没有可打印的照片。');
 if(!startBatchExport(true))return;
 try{
  const indices=single?[singlePage]:occupiedPageIndices96(),pages=indices.length,L=currentLayout;
  await prepareFonts72(single?pageRecords(singlePage):records);
  const images=[];
  let encoded=0;
  for(const [index,pg] of indices.entries()){
   const image=await pdfImage(pg);encoded=checkEncodedBudget98(encoded,image.bytes.byteLength);images.push(image);
   msg(`正在生成PDF：${index+1} / ${pages} 页`);
  }
  const stem=single?'proof_page_'+String(singlePage+1).padStart(3,'0'):pages+'_pages';
  downloadBlob(createMultiPagePDF(images,L),printName(stem+'_'+exportPpi+'ppi','pdf'));
  registerBatch(single?'page':'all');
  recordPrintJob(single?'PDF试印 · 第 '+(singlePage+1)+' 页':'PDF整批',singlePage);
  const scope=single?'第 '+(singlePage+1)+' 页试印':'整批 '+pages+' 页';
  msg(scope+' PDF 已生成。请按 '+dimStr(L.PW)+' × '+dimStr(L.PH)+' mm、100% 实际尺寸打印。');
 }catch(e){reportExportError(e);}finally{finishBatchExport();}
}
async function openPrintPage(){
 const win=window.open('','_blank');if(!win){msg('浏览器拦截打印窗口，请允许弹窗。');return;}
 if(!startBatchExport()){win.close();return;}
 try{
  await prepareFonts72(records);const L=currentLayout,pgs=[],indices=occupiedPageIndices96();let encoded=0;
  for(const [index,pg] of indices.entries()){const blob=await pageBlob(pg);encoded=checkEncodedBudget98(encoded,blob.size);if(win.closed)throw new Error('打印窗口已关闭');pgs.push(win.URL.createObjectURL(blob));msg(`正在准备打印：${index+1}/${indices.length} 页`);}
  const wIn=(L.PW/25.4).toFixed(6),hIn=(L.PH/25.4).toFixed(6);
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>拾光印社 · Instant Film Studio · 打印预览</title><style>@page{size:${wIn}in ${hIn}in;margin:0}html,body{margin:0;padding:0;background:#fff}.sheet{width:${L.PW}mm;height:${L.PH}mm;page-break-after:always;break-after:page;overflow:hidden}.sheet:last-child{page-break-after:auto;break-after:auto}.sheet img{display:block;width:100%;height:100%;object-fit:contain} @media screen{.sheet{box-shadow:0 0 10px #777;margin:14px auto}}</style></head><body>${pgs.map(src=>`<div class="sheet"><img src="${src}" /></div>`).join('')}<script>Promise.all(Array.from(document.images).map(i=>i.decode())).then(()=>setTimeout(()=>window.print(),300)).catch(()=>{const p=document.createElement('p');p.textContent='打印图片未能完整加载，已停止自动打印，请关闭此页并重新输出。';document.body.prepend(p);});window.addEventListener('pagehide',()=>{for(const i of document.images)try{URL.revokeObjectURL(i.src);}catch(_){}});<\/script>
</body></html>`);
  win.document.close(); registerBatch();recordPrintJob('打开打印对话框');msg(`已打开 ${pgs.length} 页打印页；请在打印设置中选择实际尺寸、关闭缩放。`);
 }catch(e){for(const u of pgs)try{win.URL.revokeObjectURL(u);}catch(_){}win.close();reportExportError(e);}finally{finishBatchExport();}
}
function openCalibrationPage(){
 const win=window.open('','_blank');if(!win){msg('请允许浏览器打开新窗口，以生成标尺测试页。');return;}
 const L=currentLayout;if(!L){win.close();msg('请选择有效纸张尺寸。');return;}
 const c=document.createElement('canvas');c.width=Math.round(PX(L.PW));c.height=Math.round(PX(L.PH));
 const k=c.getContext('2d');k.fillStyle='#fff';k.fillRect(0,0,c.width,c.height);
 const horizontal=L.PW>=110; if(!horizontal&&L.PH<110){win.close();msg('纸张两边都不足110mm，请先选6寸或更大纸张。');return;}
 k.strokeStyle='#222';k.lineWidth=2;
 const cx=L.PW/2,cy=L.PH/2,half=50;
 if(horizontal){
  k.beginPath();k.moveTo(PX(cx-half),PX(cy));k.lineTo(PX(cx+half),PX(cy));k.stroke();
  for(const t of [-50,-25,0,25,50]){k.beginPath();k.moveTo(PX(cx+t),PX(cy-3));k.lineTo(PX(cx+t),PX(cy+3));k.stroke();}
 }else{
  k.beginPath();k.moveTo(PX(cx),PX(cy-half));k.lineTo(PX(cx),PX(cy+half));k.stroke();
  for(const t of [-50,-25,0,25,50]){k.beginPath();k.moveTo(PX(cx-3),PX(cy+t));k.lineTo(PX(cx+3),PX(cy+t));k.stroke();}
 }
 k.fillStyle='#202020';k.font=`${PX(3)}px Arial,sans-serif`;k.textAlign='center';
 k.fillText('100 mm CALIBRATION',PX(cx),PX(cy-(horizontal?10:55)));
 k.font=`${PX(2)}px Arial,sans-serif`;k.fillText('Print at 100% / actual size; disable Fit to Page',PX(cx),PX(cy+(horizontal?10:55)));
 const img=c.toDataURL('image/png'),wIn=(L.PW/25.4).toFixed(6),hIn=(L.PH/25.4).toFixed(6);
 win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>100 mm Printer Calibration</title><style>@page{size:${wIn}in ${hIn}in;margin:0}html,body{margin:0;padding:0}img{display:block;width:${L.PW}mm;height:${L.PH}mm;max-width:none}</style></head><body><img src="${img}" onload="setTimeout(()=>window.print(),300)"></body></html>`);
 win.document.close();msg('已打开100mm校准测试页。打印后用尺测量两端刻度之间的实际长度。');
}
function showCalibration(){
 $('#measuredMm').value=(100/(calibration.scale||1)).toFixed(2);
 $('#calOffsetX').value=calibration.dx;$('#calOffsetY').value=calibration.dy;$('#calAngle').value=calibration.angle||0;
 $('#calibrationStatus').textContent=`当前补偿比例 ${(100*calibration.scale).toFixed(3)}% · 水平偏移 ${calibration.dx} mm · 垂直偏移 ${calibration.dy} mm · 旋转 ${calibration.angle||0}°。`;
}
function applyCalibration(){
 const measured=Number($('#measuredMm').value),dx=Number($('#calOffsetX').value),dy=Number($('#calOffsetY').value),angle=Number($('#calAngle').value);
 if(!Number.isFinite(measured)||measured<95||measured>105){msg('测量值必须在95–105mm之间；偏差过大请优先核对纸型和打印比例。');return;}
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)>10||Math.abs(dy)>10){msg('偏移范围应在-10至10mm之间。');return;}
 if(!Number.isFinite(angle)||Math.abs(angle)>3){msg("旋转范围为 -3 至 3°。");return;}
 const scale=Math.max(.95,Math.min(1.05,100/measured)); calibration={scale,dx,dy,angle};persistCalibration();showCalibration();draw();msg(`校准已保存：输出放大倍率为 ${scale.toFixed(4)}。`);
}
// Bind global controls
setupButtons();

// V20: offline project packages, order management, duplicate review, and print queue.
