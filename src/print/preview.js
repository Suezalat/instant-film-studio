function draw(){reconcileSelection();try{drawPrint();}finally{syncUnified();renderSharedEditor();}}
// Editing a single photo must not rasterize a hidden sheet on every slider event.
let paperPreviewDirty=true,sheetPreviewPpi=300;
function refreshPaperPreview(){
 if(!currentLayout)return;
 if(paperPreviewDirty){
  // A large custom sheet must remain editable even if its requested export cannot fit.
  const previous=renderPpi;
  const area=currentLayout.PW*currentLayout.PH;
  sheetPreviewPpi=Math.min(300,Math.floor(25.4*Math.sqrt(12000000/area)));
  try{
   renderPpi=sheetPreviewPpi;
   renderCanvas(false,pageIndex);
   paperPreviewDirty=false;
  }finally{renderPpi=previous;}
 }
 previewSizing();
}
function drawPrint(){
 paperPreviewDirty=true;
 const L=currentLayout;syncPreviewPhoto();gradeSyncControls();
 if(!records.some(r=>r.file))syncStartSheet(L);
 if(!L){updatePageNavigation();showOutputQuality();cv.width=900;cv.height=500;ctx.fillStyle='#1d2025';ctx.fillRect(0,0,900,500);
 ctx.fillStyle='#f1d0aa';ctx.textAlign='center';ctx.font='40px sans-serif';
 ctx.fillText('请调整打印纸或排版设置',450,265);
 $('#status').textContent='纸张过小或尺寸无效。';
 for(const id of ['pngBtn','zipBtn','pdfBtn','printBtn'])$('#'+id).disabled=true;$('#overflowWarning').textContent='';showClearance();preflight97(null);previewSizing();return;}
 updatePageNavigation();
 const head=$('#pinnedPreview');
 if(!head||head.dataset.view==='paper')refreshPaperPreview();
 showClearance();showOutputQuality();
 const total=records.filter(r=>r.file).length, inside=pageRecords(pageIndex).filter(r=>r?.img).length;
 const pending=records.filter(r=>r.file&&!r.img).length;
 const chk=checkNumbers(),bad=mismatchedPages(),outside=unsafePages(),risk=riskPages();
 $('#layoutInfo').textContent=`${sizeSummary(pageRecords(pageIndex))||film().name} · ${dimStr(L.PW)}×${dimStr(L.PH)} mm · ${sheetSummary(L)} · 第 ${pageIndex+1} / ${getPageCount()} 页`;
 $('#status').textContent=total?`已导入 ${total} 张照片；当前页 ${inside} 张。打印稿自动跳过空槽。`:'选择照片后即可导出打印文件。';
 $('#overflowWarning').textContent=outside.length?`第 ${outside.join('、')} 页的成品可能超出纸面，请减小固定偏移/旋转，或更换纸型。`:bad.length?`第 ${bad.join('、')} 页有照片固定方向无法满足，请改为自动方向或调整纸张配置。`:pending?`有 ${pending} 张照片未完成解码，请重新导入或转为JPEG。`:risk.length?`第 ${risk.join('、')} 页在设定的随机进纸误差下有截断风险；保留原容量，可导出试印。`:'';
 const limits=preflight97(L,total,pending,bad,outside,risk,inside);
 const ready=total>0&&!limits?.overLimit&&!pending&&!bad.length&&!outside.length&&chk.ok&&!exportInProgress;
 for(const id of ['pngBtn','zipBtn','pdfBtn','printBtn'])$('#'+id).disabled=!ready;
 $('#pngBtn').disabled=!ready||!inside;
 $('#pdfBtn').disabled=!ready||!!limits?.noPdf;
}

function checkNumbers(){return {ok:true,errors:[],warnings:[]};}
function registerBatch(scope='all'){return true;} // Keep legacy export call sites, never update the old ledger.
function applySequence(start){} // Legacy project compatibility only.
function refreshHistory(){ const list=$('#historyList'); if(!list) return; list.innerHTML=''; const term=$('#historySearch').value.trim().toLowerCase(); const items=[...ledger.entries].sort((a,b)=>{const x=parseNumber(a.key),y=parseNumber(b.key);return(y?.base||0)-(x?.base||0)||String(b.key).localeCompare(String(a.key));}).filter(e=>!term||String(e.fileName||'').toLowerCase().includes(term)||displayKey(e.key).toLowerCase().includes(term)); if(!items.length){ list.textContent='暂无匹配记录'; return; } items.slice(0,300).forEach(e=>{ const row=document.createElement('div'); row.className='historyRow'; const name=document.createElement('div'); name.className='historyName'; name.textContent=e.fileName||'照片'; name.title=e.fileName||''; const input=document.createElement('input'); input.className='textInput'; input.value=displayKey(e.key); const save=document.createElement('button'); save.className='minor'; save.textContent='保存'; save.onclick=()=>{ const p=parseNumber(input.value); if(!p) return msg('历史编号格式不正确。'); if(ledger.entries.some(x=>x!==e&&x.key===p.key)) return msg('历史编号冲突。'); e.key=p.key; e.recordedAt=new Date().toISOString(); ledger.highWater=Math.max(ledger.highWater,p.base); persistLedger(); refreshHistory(); updateSequenceSummary(); msg('历史编号已保存。'); }; row.append(name,input,save); list.appendChild(row); }); }
