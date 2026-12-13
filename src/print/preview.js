function draw(){reconcileSelection();try{drawPrint();}finally{syncUnified();renderSharedEditor();}}
function preflight97(L,total=0,pending=0,bad=[],outside=[],risk=[]){
 const summary=$('#preflightSummary97'),warning=$('#preflightRisk97'),fallback=$('#compatiblePpi98');if(!summary||!warning||!fallback)return;
 fallback.hidden=true;if(!L){summary.textContent='纸张配置无效，请调整纸型。';warning.textContent='';return;}
 const pages=occupiedPageIndices96().length,area=film().w*film().h,usage=pages?Math.min(100,total*area/(pages*L.PW*L.PH)*100):0;
 const ppi=outputPpi(),fits=outputFits(L,ppi),compatible=OUTPUT_PPIS.filter(p=>p<ppi&&outputFits(L,p)).pop();
 summary.textContent=total?`${total} 张 · ${pages} 张打印纸 · 成品 ${dimStr(film().w)}×${dimStr(film().h)} mm · 纸面成品面积占比 ${usage.toFixed(1)}%`:'尚未导入照片。';
 warning.textContent=[pending?`${pending} 张照片尚未解码`:'',bad.length?`第 ${bad.join('、')} 页方向不匹配`:'',outside.length?`第 ${outside.join('、')} 页超出纸面`:'',risk.length?`第 ${risk.join('、')} 页存在预计进纸截断风险`:'',!fits?'当前分辨率超出本机画布限制':''].filter(Boolean).join('；')||(total?'未发现当前几何配置问题；打印机实际误差仍需试印。':'');
 if(!fits&&compatible){fallback.textContent=`改用 ${compatible} PPI`;fallback.hidden=false;fallback.onclick=()=>{if(archiveBusy())return;$('#outputPpi').value=String(compatible);$('#outputPpi').dispatchEvent(new Event('change'));};}
}
// Editing a single photo must not rasterize a hidden sheet on every slider event.
let paperPreviewDirty=true;
function refreshPaperPreview(){
 if(!currentLayout)return;
 if(paperPreviewDirty){
  renderCanvas(false,pageIndex);
  paperPreviewDirty=false;
 }
 previewSizing();
}
function drawPrint(){
 paperPreviewDirty=true;
 const L=currentLayout;syncPreviewPhoto();gradeSyncControls();
 if(!L){showOutputQuality();cv.width=900;cv.height=500;ctx.fillStyle='#fff';ctx.fillRect(0,0,900,500);$('#status').textContent='纸张过小或尺寸无效。';
 for(const id of ['pngBtn','zipBtn','pdfBtn','printBtn'])$('#'+id).disabled=true;$('#overflowWarning').textContent='';showClearance();preflight97(null);previewSizing();return;}
 updatePageNavigation();
 const head=$('#pinnedPreview');
 if(!head||head.dataset.view==='paper')refreshPaperPreview();
 showClearance();showOutputQuality();
 const total=records.filter(r=>r.file).length, inside=pageRecords(pageIndex).filter(r=>r?.img).length;
 const pending=records.filter(r=>r.file&&!r.img).length;
 const chk=checkNumbers(),bad=mismatchedPages(),outside=unsafePages(),risk=riskPages();
 $('#layoutInfo').textContent=`${film().name} · ${dimStr(L.PW)}×${dimStr(L.PH)} mm · 每页最多 ${L.count} 张 · 第 ${pageIndex+1} / ${getPageCount()} 页`;
 $('#status').textContent=total?`已导入 ${total} 张照片；当前页 ${inside} 张。打印稿自动跳过空槽。`:'选择照片后即可导出打印文件。';
 $('#overflowWarning').textContent=outside.length?`第 ${outside.join('、')} 页的成品可能超出纸面，请减小固定偏移/旋转，或更换纸型。`:bad.length?`第 ${bad.join('、')} 页有照片固定方向无法满足，请改为自动方向或调整纸张配置。`:pending?`有 ${pending} 张照片未完成解码，请重新导入或转为JPEG。`:risk.length?`第 ${risk.join('、')} 页在设定的随机进纸误差下有截断风险；保留原容量，可导出试印。`:'';
 preflight97(L,total,pending,bad,outside,risk);
 const ready=total>0&&!pending&&!bad.length&&!outside.length&&chk.ok&&!exportInProgress;
 for(const id of ['pngBtn','zipBtn','pdfBtn','printBtn'])$('#'+id).disabled=!ready;
 $('#pngBtn').disabled=!ready||!inside;
 $('#pdfBtn').disabled=!ready;
}

function checkNumbers(){return {ok:true,errors:[],warnings:[]};}
function registerBatch(scope='all'){return true;} // Keep legacy export call sites, never update the old ledger.
function applySequence(start){} // Legacy project compatibility only.
function refreshHistory(){ const list=$('#historyList'); if(!list) return; list.innerHTML=''; const term=$('#historySearch').value.trim().toLowerCase(); const items=[...ledger.entries].sort((a,b)=>{const x=parseNumber(a.key),y=parseNumber(b.key);return(y?.base||0)-(x?.base||0)||String(b.key).localeCompare(String(a.key));}).filter(e=>!term||String(e.fileName||'').toLowerCase().includes(term)||displayKey(e.key).toLowerCase().includes(term)); if(!items.length){ list.textContent='暂无匹配记录'; return; } items.slice(0,300).forEach(e=>{ const row=document.createElement('div'); row.className='historyRow'; const name=document.createElement('div'); name.className='historyName'; name.textContent=e.fileName||'照片'; name.title=e.fileName||''; const input=document.createElement('input'); input.className='textInput'; input.value=displayKey(e.key); const save=document.createElement('button'); save.className='minor'; save.textContent='保存'; save.onclick=()=>{ const p=parseNumber(input.value); if(!p) return msg('历史编号格式不正确。'); if(ledger.entries.some(x=>x!==e&&x.key===p.key)) return msg('历史编号冲突。'); e.key=p.key; e.recordedAt=new Date().toISOString(); ledger.highWater=Math.max(ledger.highWater,p.base); persistLedger(); refreshHistory(); updateSequenceSummary(); msg('历史编号已保存。'); }; row.append(name,input,save); list.appendChild(row); }); }
