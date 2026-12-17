(function initAppearance(){
 const frame=$('#batchFrameStyle'),color=$('#batchBorderColor'),font=$('#batchFontStyle');
 frame.innerHTML=Object.entries(FRAME_STYLES).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
 color.innerHTML=Object.entries(BORDER_COLORS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
 font.innerHTML=fontEntries104().map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
 frame.value='classic'; color.value='white'; font.value='auto';
 const scopeRecords=()=>{const L=currentLayout,onlyLoaded=$('#frameStyleScope').value==='loaded';return records.filter((r,i)=>onlyLoaded?Boolean(r.file):pageRecords(pageIndex).includes(r));};
 const swatches=$('#borderSwatches');
 function renderSwatches(){swatches.replaceChildren();for(const [key,v] of Object.entries(BORDER_COLORS)){
   const b=document.createElement('button');b.type='button';b.className='colorSwatch'+(color.value===key?' active':'');b.setAttribute('aria-pressed',String(color.value===key));
   b.innerHTML=`<i style="background:${v.fill}"></i>${v.name}`;
   b.onclick=()=>{color.value=key;renderSwatches();$('#appearanceStatus').textContent=`已选择「${v.name}」，点击“应用边框颜色”即可套用到照片。`;};swatches.appendChild(b);
  }}
 renderSwatches();color.onchange=renderSwatches;
 $('#applyFrameStyleBatch').onclick=()=>{if(archiveBusy())return;const list=scopeRecords(),key=FRAME_STYLES[frame.value]?frame.value:'classic';list.forEach(r=>r.frameStyle=key);buildSlots();draw();$('#frameStyleStatus').textContent=`已将「${FRAME_STYLES[key].name}」套用至 ${list.length} 个照片位。`;msg(`已更新 ${list.length} 个照片位的边框版式。`);};
 $('#resetFrameStyleBatch').onclick=()=>{if(archiveBusy())return;const list=scopeRecords();list.forEach(r=>r.frameStyle='classic');frame.value='classic';buildSlots();draw();$('#frameStyleStatus').textContent=`已恢复 ${list.length} 个照片位的经典日期戳。`;msg('已恢复经典日期戳版式。');};
 $('#applyAppearanceBatch').onclick=()=>{if(archiveBusy())return;const list=scopeRecords(),k=BORDER_COLORS[color.value]?color.value:'white';list.forEach(r=>r.borderColor=k);buildSlots();draw();$('#appearanceStatus').textContent=`已为 ${list.length} 个照片位应用「${BORDER_COLORS[k].name}」。`;msg('已应用边框颜色，字体保持不变。');};
 $('#resetAppearanceBatch').onclick=()=>{if(archiveBusy())return;const list=scopeRecords();list.forEach(r=>r.borderColor='white');color.value='white';renderSwatches();buildSlots();draw();$('#appearanceStatus').textContent=`已将 ${list.length} 个照片位恢复为纯白边框。`;msg('已恢复默认边框颜色，字体保持不变。');};
})();
$('#paperType').addEventListener('change',()=>{$('#customPaperBox').style.display=$('#paperType').value==='custom'?'grid':'none';relayout();});
['customW','customH'].forEach(id=>$('#'+id).addEventListener('change',relayout));
$('#cardOrientMode').addEventListener('change',relayout);
$('#maxSlots').addEventListener('change',relayout);
$('#gapMm').addEventListener('change',relayout);
$('#cropMarks').addEventListener('change',draw);
$('#historySearch').addEventListener('input',refreshHistory);
$('#applySequence').onclick=()=>{ applySequence($('#seriesStart').value); msg('已按起始编号重排。'); };
$('#useNext').onclick=()=>{ applySequence(nextBase()); msg('已根据历史记录分配新编号。'); };
$('#saveSeriesStart').onclick=()=>{ const n=Math.max(1, Number($('#seriesStart').value)||1); if(!confirm(`将全局自动编号起点设置为 ${'No.'+String(n).padStart(3,'0')}，之后新的自动编号会从这里开始继续。确定继续？`)) return; ledger.highWater=n-1; persistLedger(); applySequence(n); refreshHistory(); updateSequenceSummary(); msg('已保存全局默认起始号，并按该起始号重排当前页面。'); };
$('#newBatch').onclick=()=>{
 if(archiveBusy())return;
 const count=records.filter(r=>r.file).length;
 if((count||lastRemoval)&&!confirm('新建批次将清空全部 '+count+' 张照片和移除恢复记录。未保存的修改将丢失，原文件保留。继续吗？'))return;
 lastRemoval=null;
 records.forEach((_,i)=>clearSlot(i));
 setSelection(null);
 pageIndex=0;
 relayout();
 msg('已新建空白批次。');
};
$('#clearAll').onclick=clearCurrentSheet;
let selectedFilmBatch='warm';
function renderFilmPresetButtons(){
 const box=$('#filmPresetButtons');box.replaceChildren();
 for(const [key,p] of Object.entries(FILM_LOOKS)){
  const b=document.createElement('button');b.type='button';b.className='filmPresetBtn'+(selectedFilmBatch===key?' active':'');
  const title=document.createElement('strong');title.textContent=p.name;const detail=document.createElement('small');detail.textContent=p.desc;b.append(title,detail);b.setAttribute('aria-pressed',String(selectedFilmBatch===key));
  b.onclick=()=>{selectedFilmBatch=key;renderFilmPresetButtons();
refreshLutLibrary();$('#filmBatchStatus').textContent=`已选择「${p.name}」，点击“一键套用”将应用到当前已导入照片。`;};box.appendChild(b);
 }
}
renderFilmPresetButtons();
$('#filmBatchStrength').addEventListener('input',()=>{$('#filmBatchStrengthValue').textContent=$('#filmBatchStrength').value+'%';});
$('#filmBatchGrain').addEventListener('input',()=>{$('#filmBatchGrainValue').textContent=$('#filmBatchGrain').value+'%';});
$('#applyFilmBatch').onclick=()=>{
 if(archiveBusy())return;
 const loaded=records.filter(r=>r.file&&r.img);if(!loaded.length){msg('请先导入照片，再应用胶片效果。');return;}
 loaded.forEach(r=>{r.filmPreset=selectedFilmBatch;r.filmStrength=Number($('#filmBatchStrength').value);r.filmGrain=Number($('#filmBatchGrain').value);});
 buildSlots();draw();$('#filmBatchStatus').textContent=`已将「${FILM_LOOKS[selectedFilmBatch].name}」应用到 ${loaded.length} 张照片。`;
 msg(`已为 ${loaded.length} 张照片套用胶片效果，导出打印稿也会包含该效果。`);
};
$('#resetFilmBatch').onclick=()=>{
 if(archiveBusy())return;
 const loaded=records.filter(r=>r.file&&r.img);if(!loaded.length){msg('当前没有已导入照片。');return;}
 loaded.forEach(r=>{r.filmPreset='original';r.filmStrength=75;r.filmGrain=18; r.lutId=''; r.lutStrength=100;r.adjustments=cleanGrade();});clearLutCache();buildSlots();gradeSyncControls(true);draw();
 $('#filmBatchStatus').textContent=`已还原 ${loaded.length} 张照片的原始色彩。`;
 msg(`已还原 ${loaded.length} 张照片的原图效果。`);
};
$('#batchLutStrength').addEventListener('input',()=>{$('#batchLutStrengthValue').textContent=$('#batchLutStrength').value+'%';});$('#batchLutStrength').addEventListener('change',refreshLutLibrary);
$('#lutUpload').onchange=async e=>{if(archiveBusy()){e.target.value='';return;}const f=e.target.files?.[0]; if(!f) return; try{await importLutFile(f);}catch(err){$('#lutStatus').textContent='LUT 导入失败：'+err.message; msg('LUT 导入失败：'+err.message);} finally{e.target.value='';}}
$('#applyLutBatch').onclick=()=>{if(archiveBusy())return;const loaded=records.filter(r=>r.file&&r.img); const id=$('#batchLutSelect').value; if(!loaded.length){msg('请先导入照片。');return;} loaded.forEach(r=>{r.lutId=findLut(id)?id:''; r.lutStrength=Number($('#batchLutStrength').value);}); clearLutCache(); buildSlots(); draw(); $('#lutStatus').textContent=id&&findLut(id)?`已将 LUT「${findLut(id).name}」套用到 ${loaded.length} 张照片。`:`已清除 ${loaded.length} 张照片的 LUT。`; msg($('#lutStatus').textContent);};
$('#clearLutBatch').onclick=()=>{if(archiveBusy())return;const loaded=records.filter(r=>r.file&&r.img); if(!loaded.length){msg('当前没有已导入照片。');return;} loaded.forEach(r=>{r.lutId=''; r.lutStrength=100;}); clearLutCache(); buildSlots(); draw(); $('#lutStatus').textContent=`已清除 ${loaded.length} 张照片的 LUT。`; msg($('#lutStatus').textContent);};
function archiveBusy(){return isBatchImporting||isProjectWorking||exportInProgress;}
function syncArchiveControls(syncBadge=true){
 $('#archiveAll').setAttribute('aria-pressed',String(archiveDefault));$('#casualAll').setAttribute('aria-pressed',String(!archiveDefault));
 if(syncBadge){$('#batchShowNumber').value=archiveBadgeDefault?'show':'hide';$('#batchNumberReplacement').value=archiveReplacementDefault;$('#batchNumberReplacement').dispatchEvent(new Event('stamprestore66'));}
 const loaded=records.filter(r=>r.file),n=loaded.filter(r=>r.archive!==false).length;
 $('#archiveModeStatus').textContent=`当前默认：${archiveDefault?'归档':'非归档'} · 已导入 ${n} 张归档 / ${loaded.length-n} 张非归档。后续导入自动沿用。`;
}
$('#applyNumberBadgeBatch').onclick=()=>{
 if(archiveBusy())return msg('请先完成当前导入或导出。');
 archiveBadgeDefault=$('#batchShowNumber').value!=='hide';const rep=$('#batchNumberReplacement').value;
 archiveReplacementDefault=Object.hasOwn(NUMBER_REPLACEMENTS,rep)?rep:'none';
 records.forEach(r=>{r.showNumber=r.archive!==false&&archiveBadgeDefault;r.numberReplacement=archiveReplacementDefault;});
 syncArchiveControls();buildSlots();draw();$('#numberBadgeStatus').textContent='已套用全部照片，后续导入也将沿用此水印与替换元素设置。';msg($('#numberBadgeStatus').textContent);
};
$('#showArchiveNumbers').onclick=()=>{if(archiveBusy())return msg('请先完成当前操作。');$('#batchShowNumber').value='show';$('#applyNumberBadgeBatch').click();};
$('#hideArchiveNumbers').onclick=()=>{if(archiveBusy())return msg('请先完成当前操作。');$('#batchShowNumber').value='hide';$('#applyNumberBadgeBatch').click();};
function setArchive(r,on){
 if(r.archive===on)return;
 r.archive=on;r.showNumber=on&&archiveBadgeDefault;r.number='';
 if(on&&r.file)assignNewNumberForRecord(r,records.indexOf(r));
}
function setArchiveBatch(on,reset=false){
 if(archiveBusy())return msg('请先完成当前导入或导出。');
 if(reset){archiveBadgeDefault=true;archiveReplacementDefault='none';}
 archiveDefault=on;
 records.forEach(r=>{setArchive(r,on);r.showNumber=on&&archiveBadgeDefault;r.numberReplacement=archiveReplacementDefault;if(!on)r.number='';else if(r.file&&!parseNumber(r.number))assignNewNumberForRecord(r,records.indexOf(r));});
 syncArchiveControls();refreshUI();msg(on?'全部照片已设为归档，后续导入自动归档；编号在成功导出后登记。':'全部照片已设为非归档，后续导入自动非归档；不占用正式编号。');
}
$('#archiveAll').onclick=()=>setArchiveBatch(true);$('#casualAll').onclick=()=>setArchiveBatch(false);$('#resetArchiveMode').onclick=()=>setArchiveBatch(true,true);
function batchRotate(degrees){
 if(archiveBusy())return;const loaded=records.filter(r=>r.file&&r.img);
 if(!loaded.length){msg('请先导入照片，再使用批量旋转。');return;}
 loaded.forEach(r=>{r.rotate=degrees===null?0:((frameRotationForRecord(r)+degrees+360)%360);r.autoRotate=false;});
 buildSlots();draw();
 msg(`已更新 ${loaded.length} 张照片的旋转角度${degrees===null?'（全部恢复 0°）':`（${degrees>0?'+':''}${degrees}°）`}。`);
}
$('#applyCaptionBatch').onclick=()=>{if(archiveBusy())return;const mode=$('#batchCaptionMode').value,txt=$('#batchCaptionText').value.trim();const loaded=records.filter(r=>r.file&&r.img);loaded.forEach(r=>{r.captionMode=mode;if(mode==='title')r.captionText=txt||'MEMORY';});buildSlots();draw();msg(`已把第二行模式套用至 ${loaded.length} 张照片。`);};
$('#batchRotate90').onclick=()=>batchRotate(90);
$('#batchRotate180').onclick=()=>batchRotate(180);
$('#batchRotateMinus90').onclick=()=>batchRotate(-90);
$('#batchRotateReset').onclick=()=>batchRotate(null);
try{const q=JSON.parse(testStorage86.getItem('instant_film_v25_quality')||'{}');if(OUTPUT_PPIS.includes(q.ppi))$('#outputPpi').value=String(q.ppi);if(q.pdf==='jpeg')$('#pdfEncoding').value='jpeg';}catch(e){}
function saveOutputQuality(){if(archiveBusy())return;try{testStorage86.setItem('instant_film_v25_quality',JSON.stringify({ppi:outputPpi(),pdf:pdfEncoding()}));}catch(e){}draw();}
$('#outputPpi').onchange=saveOutputQuality;$('#pdfEncoding').onchange=saveOutputQuality;
$('#pngBtn').onclick=exportPNG;
$('#zipBtn').onclick=exportZIP;
$('#pdfBtn').onclick=()=>exportPDF();
$('#printBtn').onclick=openPrintPage;
$('#printCalibration').onclick=openCalibrationPage;
$('#applyCalibration').onclick=applyCalibration;
$('#resetCalibration').onclick=()=>{if(exportInProgress)return;calibration={scale:1,dx:0,dy:0,angle:0};persistCalibration();showCalibration();draw();msg('已恢复1:1默认尺寸。');};
function applyPositionOnly(){if(exportInProgress)return;const dx=Number($('#calOffsetX').value),dy=Number($('#calOffsetY').value),angle=Number($('#calAngle').value);if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(angle)||Math.abs(dx)>10||Math.abs(dy)>10||Math.abs(angle)>3){msg('偏移限 ±10 mm，旋转限 ±3°。');return;}Object.assign(calibration,{dx,dy,angle});persistCalibration();showCalibration();draw();}
for(const id of ['calOffsetX','calOffsetY','calAngle'])$('#'+id).addEventListener('change',applyPositionOnly);
$$('[data-nudge]').forEach(b=>b.onclick=()=>{if(exportInProgress)return;const [key,step]=b.dataset.nudge.split(','),lim=key==='angle'?3:10;calibration[key]=Math.max(-lim,Math.min(lim,Math.round(((calibration[key]||0)+Number(step))*10)/10));persistCalibration();showCalibration();draw();});
$('#centerPosition').onclick=()=>{if(exportInProgress)return;Object.assign(calibration,{dx:0,dy:0,angle:0});persistCalibration();showCalibration();draw();};
$('#showSafeGuides').onchange=()=>{if(!archiveBusy())draw();};
for(const id of ['cutGapTarget','skewReserve','feedReserve','printerBorder'])$('#'+id).onchange=()=>{if(exportInProgress)return;const r=reserveSettings(),k={cutGapTarget:'gap',skewReserve:'angle',feedReserve:'shift',printerBorder:'border'}[id];$('#'+id).value=r[k];if(id==='cutGapTarget')relayout();else draw();};
$('#safeMargin').onchange=()=>{if(exportInProgress)return;$('#safeMargin').value=safetyMargin();relayout();};
$$('[data-margin]').forEach(b=>b.onclick=()=>{if(exportInProgress)return;$('#safeMargin').value=b.dataset.margin;relayout();});
$('#prevPage').onclick=()=>setPage(pageIndex-1);
$('#nextPage').onclick=()=>setPage(pageIndex+1);
showCalibration();
async function importPhotos(files,slot=null){
 if(!files.length)return;
 if(archiveBusy())return msg('请先完成当前操作。');
 const replacing=slot!==null,free=[];
 if(replacing)free.push(slot);
 else for(let i=0;i<MAX_BATCH_PHOTOS;i++)if(!records[i]?.file)free.push(i);
 let imported=0,failed=0;
 isBatchImporting=true;
 try{
  for(let j=0;j<files.length&&imported<free.length;j++){
   const i=free[imported];
   ensureRecords(i+1);
   if(j%3===0)msg(`正在导入照片：${j+1} / ${files.length}`);
   // Reuse the same empty slot on failure, including at a page boundary.
   if(await loadFileIntoSlot(files[j],i))imported++;
   else failed++;
  }
 }finally{
  isBatchImporting=false;
  refreshUI();
 }
 if(replacing)return msg(imported?'照片已更新。':'图片无法解码，原有内容已保留。请尝试转为 JPEG。');
 const skipped=files.length-imported-failed,total=records.filter(r=>r.img).length;
 msg(`成功导入 ${imported} 张，当前共 ${total} 张`+(total?`、${getPageCount()} 页。`:'。')+
  (failed?`${failed} 张无法解码，请转为 JPEG 后重试。`:'')+
  (skipped?`已达 ${MAX_BATCH_PHOTOS} 张上限，另有 ${skipped} 张未导入。`:''));
}
$('#batchInput').addEventListener('change',async ev=>{
 const files=Array.from(ev.target.files||[]);
 ev.target.value='';
 await importPhotos(files);
});
$('#backupLedger').onclick=()=>{ downloadBlob(new Blob([JSON.stringify({schema:5, exportedAt:new Date().toISOString(), highWater:ledger.highWater, entries:ledger.entries},null,2)], {type:'application/json'}), 'instant_film_v20_number_ledger.json'); msg('编号档案 JSON 已导出。'); };
$('#restoreLedger').addEventListener('change', async ev=>{ if(archiveBusy()){ev.target.value='';return;} const file=ev.target.files?.[0]; if(!file) return; try{ const raw=JSON.parse(await file.text());if(!raw||!Array.isArray(raw.entries)||raw.entries.length>50000)throw new Error('无效档案');const entries=raw.entries.filter(x=>x&&typeof x.fingerprint==='string'&&typeof x.key==='string');if(new Set(entries.map(x=>x.key)).size!==entries.length||new Set(entries.map(x=>x.fingerprint)).size!==entries.length)throw new Error('档案含重复编号或重复照片');if(!confirm(`将用 ${entries.length} 条记录替换本地现有 ${ledger.entries.length} 条编号，确定继续？`))return;ledger={schema:5,highWater:Math.max(0,Number(raw.highWater)||0),entries}; persistLedger(); refreshHistory(); updateSequenceSummary(); msg('编号档案已导入。'); }catch(e){ msg('编号档案导入失败：'+e.message); } });
$('#clearLedger').onclick=()=>{ if(archiveBusy())return; if(!confirm(`这会清空本浏览器保存的全部历史编号数据（当前共 ${ledger.entries.length} 条），且会把自动编号起点重置。此操作不可撤销，确定继续？`)) return; ledger={schema:5,highWater:0,entries:[]}; persistLedger(); records.forEach((r,i)=>{ if(r.file&&r.archive!==false) r.number=displayKey(i+1);else if(r.archive===false)r.number=''; }); refreshHistory(); updateSequenceSummary(); draw(); buildSlots(); msg('历史编号数据已清空，自动编号已重置。'); };
