function singleOwner109(list,selected,owner,index,busy){return !busy&&owner?.img&&owner===selected&&list[index]===owner?owner:null;}
function recordForControl109(el){const slot=el?.closest('.slot'),i=Number(slot?.dataset.slot);return slot?.isConnected&&slot.classList.contains('currentPhotoSlot')?singleOwner109(records,selectedPreviewRecord,slot._owner109,i,archiveBusy()):null;}
function setSingleAppearance109(list,selected,owner,index,key,value,busy=false){const r=singleOwner109(list,selected,owner,index,busy),dict=key==='frameStyle'?FRAME_STYLES:key==='borderColor'?BORDER_COLORS:key==='fontStyle'?FONT_STYLES:null;if(!r||!dict||!Object.hasOwn(dict,value))return false;r[key]=value;return true;}
function syncAppearance109(slot,r){if(!slot||slot._owner109!==r)return;for(const [field,attr,fallback] of [['frameStyle','framestyle','classic'],['borderColor','bordercolor','white'],['fontStyle','fontstyle','auto']]){const el=slot.querySelector('[data-'+attr+']');if(!el)continue;const value=r[field]||fallback;if([...el.options].some(o=>o.value===value))el.value=value;const bank=el.nextElementSibling;if(bank?.classList.contains('visualBank82'))for(const b of bank.children)b.setAttribute('aria-pressed',String(b.dataset.value82===value));}const title=slot.querySelector('[data-frametitle]');if(title&&document.activeElement!==title)title.value=styleHeaderText(r,r.frameStyle);}
function buildSlots(){
  const L=activeLayout(); if(!L){$('#photoSlots').innerHTML='';return;}
  ensureCurrentPageRecords();
  const box=$('#photoSlots'); box.innerHTML='';
  pageRecords(pageIndex).forEach(r=>{const i=records.indexOf(r);
    const sec=document.createElement('section'); sec.className='slot'; sec.dataset.slot=i;sec._owner109=r;
    sec.innerHTML=`
      <div class="slotHead"><h3>照片 ${i+1}</h3><span class="slotNo">${safe(NUMBER_REPLACEMENTS[r.numberReplacement]?.name||'')}</span><span class="statusBadge">${r.file? safe(r.file.name)+' · 已载入':'未选择照片'}</span></div>
      <label class="picker">选择或替换照片<input type="file" accept="image/*,.heic,.heif" data-file="${i}"></label>
      <div class="line2">
        <div><label class="fieldlabel">拍摄日期</label><input class="textInput" data-date="${i}" value="${safe(r.date)}" placeholder="YYYY.MM.DD"></div>
        <div><label class="fieldlabel">编号</label><input class="textInput" data-number="${i}" value="${safe(r.number)}" placeholder="No.001" ${r.archive===false?'disabled':''}></div>
      </div>
      <div class="line2" style="margin-top:10px">
        <div><label class="fieldlabel">纪念文字来源</label><select class="select" data-captionmode="${i}"><option value="meta" ${r.captionMode==='meta'?'selected':''}>自动拍摄参数</option><option value="title" ${r.captionMode==='title'?'selected':''}>自定义短标题</option><option value="film" ${r.captionMode==='film'?'selected':''}>胶片风格名称</option><option value="none" ${r.captionMode==='none'?'selected':''}>留空</option></select></div>
        <div><label class="fieldlabel">自定义纪念文字</label><input class="textInput" data-captiontext="${i}" maxlength="48" value="${safe(r.captionText||'')}" placeholder="例如 MEMORY / 夏日 / FRAME"></div>
      </div>
      <div class="frameTitle103"><label class="fieldlabel" for="frameTitle103-${i}">相框标题（与纪念文字独立）</label><input id="frameTitle103-${i}" class="textInput" data-frametitle="${i}" maxlength="64" value="${safe(styleHeaderText(r,r.frameStyle))}" placeholder="留空不显示标题"><div class="miniBtns"><button class="minor" type="button" data-resetframetitle="${i}">恢复模板标题</button></div><p class="filmNote">自定义标题随照片保存；清空即隐藏，恢复后随样式变化。纯日期版不显示标题。</p></div>
      <div class="footerHint" data-exifinfo="${i}">EXIF: ${safe(r.metaText||'未读取到焦距/光圈；将显示 MEMORY')}</div>
      <div class="line2" style="margin-top:10px"><div><label class="fieldlabel">边框与文字风格</label><select class="select" data-framestyle="${i}">${Object.entries(FRAME_STYLES).map(([key,style])=>`<option value="${key}" ${r.frameStyle===key?'selected':''}>${style.name}</option>`).join('')}</select></div><div><label class="fieldlabel">风格说明</label><input class="textInput" value="${safe((FRAME_STYLES[r.frameStyle]||FRAME_STYLES.classic).desc)}" disabled></div></div>
      <div class="line2" style="margin-top:10px">
        <div><label class="fieldlabel">该张边框颜色</label><select class="select" data-bordercolor="${i}">${Object.entries(BORDER_COLORS).map(([key,v])=>`<option value="${key}" ${r.borderColor===key?'selected':''}>${v.name}</option>`).join('')}</select></div>
        <div><label class="fieldlabel">该张文字字体</label><select class="select" data-fontstyle="${i}">${fontEntries104(r.fontStyle).map(([key,v])=>`<option value="${key}" ${r.fontStyle===key?'selected':''}>${v.name}</option>`).join('')}</select></div>
      </div>
      <div class="line2" style="margin-top:10px"><div><label class="fieldlabel">该张相纸方向（智能混排模式）</label><select class="select" data-cardmode="${i}" ${$('#cardOrientMode').value==='mixed'?'':'disabled'}><option value="auto" ${r.cardOrient==='auto'?'selected':''}>自动优化</option><option value="portrait" ${r.cardOrient==='portrait'?'selected':''}>固定竖放</option><option value="landscape" ${r.cardOrient==='landscape'?'selected':''}>固定横放</option></select></div><div><label class="fieldlabel">当前标记</label><input class="textInput" value="${safe(r.number)}" disabled></div></div>
      <div class="line2" style="margin-top:10px"><div><label class="fieldlabel">照片旋转</label><select class="select" data-rotate="${i}"><option value="auto" ${r.autoRotate?'selected':''}>自动识别照片方向</option><option value="0" ${!r.autoRotate&&r.rotate===0?'selected':''}>0°</option><option value="90" ${!r.autoRotate&&r.rotate===90?'selected':''}>90°</option><option value="180" ${!r.autoRotate&&r.rotate===180?'selected':''}>180°</option><option value="270" ${!r.autoRotate&&r.rotate===270?'selected':''}>270°</option></select></div><div><label class="fieldlabel">快捷操作</label><div class="miniBtns"><button type="button" class="minor" data-clear="${i}">清除此照片</button></div></div></div>
      <div class="slotFilm">
        <label class="fieldlabel">该张照片的胶片效果</label>
        <div class="line2">
          <div><select class="select" data-filmpreset="${i}">${Object.entries(FILM_LOOKS).map(([key,look])=>`<option value="${key}" ${r.filmPreset===key?'selected':''}>${look.name}</option>`).join('')}</select></div>
          <div><div class="sliderline" style="margin-top:0"><span>效果强度</span><span data-filmstrengthv="${i}">${r.filmStrength??75}%</span></div><input style="width:100%" type="range" min="0" max="100" step="5" value="${r.filmStrength??75}" data-filmstrength="${i}"></div>
        </div>
        <div class="sliderline"><span>胶片颗粒</span><span data-filmgrainv="${i}">${r.filmGrain??18}%</span></div>
        <input style="width:100%" type="range" min="0" max="100" step="5" value="${r.filmGrain??18}" data-filmgrain="${i}">
        <div class="line2" style="margin-top:10px">
          <div><label class="fieldlabel">该张归档模式</label><select class="select" data-archive="${i}"><option value="archive" ${r.archive!==false?'selected':''}>归档</option><option value="casual" ${r.archive===false?'selected':''}>非归档</option></select></div></div><div class="line2"><div><label class="fieldlabel">编号水印</label><select class="select" data-shownumber="${i}"><option value="show" ${r.showNumber!==false?'selected':''}>显示编号</option><option value="hide" ${r.showNumber===false?'selected':''}>隐藏编号</option></select></div>
          <div><label class="fieldlabel">印戳样式</label><select class="select" data-numberreplacement="${i}">${stampOptions64(r.numberReplacement||'none')}</select></div>
        </div>
        <div class="line2" style="margin-top:10px">
          <div><label class="fieldlabel">该张照片的 LUT</label><select class="select" data-lutid="${i}" data-current="${safe(r.lutId||'')}">${lutSelectOptions(r.lutId||'')}</select></div>
          <div><div class="sliderline" style="margin-top:0"><span>LUT 强度</span><span data-lutstrengthv="${i}">${r.lutStrength??100}%</span></div><input style="width:100%" type="range" min="0" max="100" step="5" value="${r.lutStrength??100}" data-lutstrength="${i}"></div>
        </div>
      </div>
      <div class="miniBtns" style="margin-top:10px">
        <label class="checkbox" style="margin:2px 0;align-items:center"><input type="checkbox" data-fliph="${i}" ${r.flipH?'checked':''}><span>左右镜像</span></label>
        <label class="checkbox" style="margin:2px 0 2px 14px;align-items:center"><input type="checkbox" data-flipv="${i}" ${r.flipV?'checked':''}><span>上下翻转</span></label>
      </div>
      <div class="footerHint">镜像仅影响照片画面，不会倒置日期、印戳或边框。</div>
      <div class="sliderline"><span>照片缩放</span><span data-zv="${i}">${Math.round(r.zoom*100)}%</span></div>
      <input type="range" min="100" max="250" value="${Math.round(r.zoom*100)}" data-zoom="${i}">
      <div class="line2"><div><div class="sliderline"><span>水平移动</span></div><input type="range" min="-100" max="100" value="${Math.round(r.dx*100)}" data-dx="${i}"></div><div><div class="sliderline"><span>垂直移动</span></div><input type="range" min="-100" max="100" value="${Math.round(r.dy*100)}" data-dy="${i}"></div></div>
    `;
    box.appendChild(sec);
  });
  foldSlots();
  gradeSyncControls(true);
  box.querySelectorAll('[data-file]').forEach(inp=>inp.addEventListener('change',async ev=>{ const i=+ev.target.dataset.file; const file=ev.target.files?.[0]; ev.target.value='';if(file)await importPhotos([file],i); }));
  box.querySelectorAll('[data-date]').forEach(el=>el.addEventListener('input',ev=>{ const r=recordForControl109(ev.target);if(!r)return;r.date=ev.target.value.trim()||'----.--.--'; draw(); }));
  box.querySelectorAll('[data-number]').forEach(el=>el.addEventListener('change',ev=>{ const r=recordForControl109(ev.target);if(!r)return;const p=parseNumber(ev.target.value); if(p){ r.number=p.label; ev.target.value=p.label; } draw(); }));
  box.querySelectorAll('[data-captionmode]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r)return;r.captionMode=el.value;draw();});
  box.querySelectorAll('[data-captiontext]').forEach(el=>el.oninput=()=>{const r=recordForControl109(el);if(!r)return;r.captionText=el.value;
   if(el.value.trim()&&r.captionMode!=='title'){
    r.captionMode='title';el.closest('.slot').querySelector('[data-captionmode]').value='title';
   }
   draw();});
  box.querySelectorAll('[data-frametitle]').forEach(el=>el.oninput=()=>{if(archiveBusy())return;const r=recordForControl109(el);if(!r)return;r.frameTitle=cleanFrameTitle103(el.value);draw();});
  box.querySelectorAll('[data-resetframetitle]').forEach(el=>el.onclick=()=>{if(archiveBusy())return;const i=+el.dataset.resetframetitle,r=recordForControl109(el);if(!r)return;r.frameTitle=null;const input=box.querySelector('[data-frametitle="'+i+'"]');if(input)input.value=styleHeaderText(r,r.frameStyle);draw();});
  box.querySelectorAll('[data-framestyle]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r||!setSingleAppearance109(records,selectedPreviewRecord,r,+el.dataset.framestyle,'frameStyle',el.value,archiveBusy()))return;draw();msg(`仅照片 ${records.indexOf(r)+1} 已切换为「${FRAME_STYLES[r.frameStyle].name}」。`);});
  box.querySelectorAll('[data-bordercolor]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r||!setSingleAppearance109(records,selectedPreviewRecord,r,+el.dataset.bordercolor,'borderColor',el.value,archiveBusy()))return;draw();msg(`仅照片 ${records.indexOf(r)+1} 边框已改为「${BORDER_COLORS[r.borderColor].name}」。`);});
  box.querySelectorAll('[data-fontstyle]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r||!setSingleAppearance109(records,selectedPreviewRecord,r,+el.dataset.fontstyle,'fontStyle',el.value,archiveBusy()))return;draw();msg(`照片 ${r.slot+1} 文字字体已切换为「${FONT_STYLES[r.fontStyle].name}」。`);});
  box.querySelectorAll('[data-cardmode]').forEach(sel=>sel.onchange=()=>{const r=recordForControl109(sel);if(!r)return;r.cardOrient=sel.value;relayout();msg('已根据该张照片的方向要求重新排版。');});
  box.querySelectorAll('[data-clear]').forEach(btn=>btn.onclick=()=>{if(recordForControl109(btn))removeCurrent110();});
  box.querySelectorAll('[data-rotate]').forEach(sel=>sel.onchange=()=>{ const r=recordForControl109(sel);if(!r)return;r.autoRotate=sel.value==='auto';r.rotate=Number(sel.value)||0; draw(); msg('已更新照片旋转角度。'); });
  box.querySelectorAll('[data-fliph]').forEach(inp=>inp.onchange=()=>{const r=recordForControl109(inp);if(!r)return;r.flipH=inp.checked;draw();msg('已更新左右镜像。');});
  box.querySelectorAll('[data-flipv]').forEach(inp=>inp.onchange=()=>{const r=recordForControl109(inp);if(!r)return;r.flipV=inp.checked;draw();msg('已更新上下翻转。');});
  box.querySelectorAll('[data-filmpreset]').forEach(el=>el.addEventListener('change',()=>{
    const r=recordForControl109(el);if(!r)return;r.filmPreset=FILM_LOOKS[el.value]?el.value:'original';draw();msg(`照片 ${r.slot+1} 已切换为「${FILM_LOOKS[r.filmPreset].name}」。`);
  }));
  box.querySelectorAll('[data-filmstrength]').forEach(el=>el.addEventListener('input',()=>{
    const i=+el.dataset.filmstrength,r=recordForControl109(el);if(!r)return;r.filmStrength=Number(el.value);const lab=box.querySelector(`[data-filmstrengthv="${i}"]`);if(lab)lab.textContent=el.value+'%';draw();
  }));
  box.querySelectorAll('[data-filmgrain]').forEach(el=>el.addEventListener('input',()=>{
    const i=+el.dataset.filmgrain,r=recordForControl109(el);if(!r)return;r.filmGrain=Number(el.value);const lab=box.querySelector(`[data-filmgrainv="${i}"]`);if(lab)lab.textContent=el.value+'%';draw();
  }));
  box.querySelectorAll('[data-archive]').forEach(el=>el.onchange=()=>{if(archiveBusy()){el.value=records[+el.dataset.archive].archive!==false?'archive':'casual';return msg('请先完成当前操作。');}setArchive(records[+el.dataset.archive],el.value==='archive');refreshUI();});
  box.querySelectorAll('[data-shownumber]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r)return;r.showNumber=r.archive!==false&&el.value!=='hide';draw();});
  box.querySelectorAll('[data-numberreplacement]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r)return;r.numberReplacement=NUMBER_REPLACEMENTS[el.value]?el.value:'none';draw();});
  box.querySelectorAll('[data-lutid]').forEach(el=>el.onchange=()=>{const r=recordForControl109(el);if(!r)return;r.lutId=findLut(el.value)?el.value:'';clearLutCache(r);draw();msg(`照片 ${r.slot+1} 的 LUT 已更新。`);});
  box.querySelectorAll('[data-lutstrength]').forEach(el=>el.addEventListener('input',()=>{const i=+el.dataset.lutstrength,r=recordForControl109(el);if(!r)return;r.lutStrength=Number(el.value)||0;clearLutCache(r);const lab=box.querySelector(`[data-lutstrengthv="${i}"]`);if(lab)lab.textContent=el.value+'%';draw();}));
  box.querySelectorAll('[data-zoom]').forEach(el=>el.addEventListener('input',ev=>{ const i=+ev.target.dataset.zoom,r=recordForControl109(ev.target);if(!r)return;r.zoom=Number(ev.target.value)/100; const lab=box.querySelector(`[data-zv="${i}"]`); if(lab) lab.textContent=ev.target.value+'%'; draw(); }));
  box.querySelectorAll('[data-dx]').forEach(el=>el.addEventListener('input',ev=>{ const r=recordForControl109(ev.target);if(!r)return;r.dx=Number(ev.target.value)/100; draw(); }));
  box.querySelectorAll('[data-dy]').forEach(el=>el.addEventListener('input',ev=>{ const r=recordForControl109(ev.target);if(!r)return;r.dy=Number(ev.target.value)/100; draw(); }));
}
// V110: remove a photo by identity, preserving the other record objects and their settings.
function removalPlan110(list,source){const live=list.filter(r=>r?.file),i=live.indexOf(source);if(i<0)return null;const rest=live.filter(r=>r!==source);return {rest,next:rest[Math.min(i,rest.length-1)]||null,index:i};}
// A single recovery point holds files and edit records, never decoded bitmaps.
let lastRemoval=null;
function rememberRemoval(indices){
 const before=records.slice(),removed=indices.map(i=>before[i]);
 const survivors=before.filter(r=>r.file&&!removed.includes(r)).map(r=>[r,r.file]);
 lastRemoval={before,removed,survivors,selection:selectedPreviewRecord};
 for(const i of indices){
  clearSlot(i);
  const r=before[i];
  r.url=null;r.img=null;r._lutCanvas=null;r._lutSig='';
 }
}
function removalStillValid(item){
 if(!item||item!==lastRemoval)return false;
 const current=records.filter(r=>r.file);
 return current.length===item.survivors.length&&item.survivors.every(([r,file],i)=>r===current[i]&&file===r.file);
}
function removeCurrent110(){
 const source=selectedPreviewRecord;
 if(archiveBusy()||!source?.img)return;
 if(records.some(r=>r.file&&!r.img))return msg('请先等待照片导入完成。');
 const plan=removalPlan110(records,source);
 if(!plan||!confirm('移除第 '+(plan.index+1)+' 张照片「'+source.file.name+'」？原文件保留。'))return;
 if(archiveBusy()||selectedPreviewRecord!==source||!records.includes(source))return;
 rememberRemoval([records.indexOf(source)]);
 setSelection(plan.next);
 compactAndOrder(plan.rest);
 msg('');
}
function clearCurrentSheet(){
 if(archiveBusy()||!currentLayout)return;
 const page=pageIndex,cap=getPageCapacity(),plan=currentLayout;
 const indices=pageRecords(page).flatMap(r=>r?.file?[records.indexOf(r)]:[]);
 if(!indices.length)return msg('当前页没有照片。');
 if(!confirm('移除第 '+(page+1)+' 页的 '+indices.length+' 张照片？其余照片将重新排版，原文件保留。'))return;
 if(archiveBusy()||pageIndex!==page||currentLayout!==plan)return;
 rememberRemoval(indices);
 if(plan.sheets){
  // Sheet membership can be non-contiguous. Only remove the recorded identities.
  records=records.filter((_,i)=>!indices.includes(i));
  records.forEach((r,i)=>r.slot=i);
  setSelection(null);
  refreshUI();msg('');return;
 }
 records.splice(page*cap,cap);
 records.forEach((r,i)=>r.slot=i);
 pageIndex=Math.min(page,getPageCount()-1);
 setSelection(pageRecords(pageIndex).find(r=>r?.img)||null);
 refreshUI();
 msg('');
}
function changeFrame110(list,source,key,value,busy=false){return setSingleAppearance109(list,source,source,list.indexOf(source),key,value,busy);}
function clearSlot(i){const r=records[i];if(r?.url)URL.revokeObjectURL(r.url);records[i]=makeRecord(i);}
function relayout(){
 syncArchiveControls(false);
 closePaperChoices();
 currentLayout=chooseLayout();pageIndex=Math.min(pageIndex,getPageCount()-1);if(selectedPreviewRecord?.img&&records.includes(selectedPreviewRecord)&&getPageCapacity())pageIndex=locationOf(selectedPreviewRecord)?.p??0;ensureCurrentPageRecords();
 updateMeta();reconcileSelection();buildSlots();draw();updateSequenceSummary();refreshHistory();refreshProjectGallery();
}
function refreshSlotsVisual(){syncArchiveControls(false);buildSlots();refreshProjectGallery();}
function updateSequenceSummary(){const n=nextBase();$('#seriesStart').value=n;}
