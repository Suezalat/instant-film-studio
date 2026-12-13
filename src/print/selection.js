// V20: startup and module lifecycle.
function refreshUI(){
 syncArchiveControls(false);
 currentLayout=chooseLayout();pageIndex=Math.min(pageIndex,getPageCount()-1);if(selectedPreviewRecord?.img&&records.includes(selectedPreviewRecord)&&getPageCapacity())pageIndex=Math.floor(records.indexOf(selectedPreviewRecord)/getPageCapacity());ensureCurrentPageRecords();
 updateMeta();reconcileSelection();buildSlots();refreshLutLibrary();draw();updateSequenceSummary();refreshHistory();refreshProjectGallery();refreshPrintJobs();
}

// V25 preview UI: CSS-only viewing transforms, independent from rendering/export PPI.
let viewRotation=0,viewPercent=100,viewIsPixel=false,selectedPreviewRecord=null;
const viewCanvas=$('#paper'),viewStage=$('#viewStage'),viewSheet=$('#viewSheet');
function previewSizing(){
 const w=viewCanvas.width||1,h=viewCanvas.height||1,quarter=viewRotation%180!==0,rw=quarter?h:w,rh=quarter?w:h;
 const st=getComputedStyle(viewStage),aw=Math.max(1,viewStage.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight));
 const ah=Math.max(100,window.innerHeight*(innerWidth<=640?.57:.65)-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-2);
 const fit=Math.min(aw/rw,ah/rh),scale=viewIsPixel?1:fit*viewPercent/100;
 viewSheet.style.width=`${rw*scale}px`;viewSheet.style.height=`${rh*scale}px`;
 viewCanvas.style.width=`${w*scale}px`;viewCanvas.style.height=`${h*scale}px`;viewCanvas.style.transform=`translate(-50%,-50%) rotate(${viewRotation}deg)`;
 $('#viewZoomLabel').textContent=viewIsPixel?'1:1':viewPercent+'%';$('#viewAngleLabel').textContent=viewRotation+'°';$('#viewZoom').value=viewPercent;
 $('#viewFit').setAttribute('aria-pressed',String(!viewIsPixel&&viewPercent===100));$('#viewPixel').setAttribute('aria-pressed',String(viewIsPixel));
}
function setViewZoom(value){viewIsPixel=false;viewPercent=Math.max(50,Math.min(400,Number(value)||100));previewSizing();}
$('#viewLeft').onclick=()=>{viewRotation=(viewRotation+270)%360;previewSizing();};$('#viewRight').onclick=()=>{viewRotation=(viewRotation+90)%360;previewSizing();};
$('#viewZoom').oninput=e=>setViewZoom(e.target.value);$('#viewMinus').onclick=()=>setViewZoom(viewPercent-20);$('#viewPlus').onclick=()=>setViewZoom(viewPercent+20);
$('#viewFit').onclick=()=>{setViewZoom(100);viewStage.scrollLeft=viewStage.scrollTop=0;};$('#viewPixel').onclick=()=>{viewIsPixel=true;previewSizing();};$('#viewReset').onclick=()=>{viewRotation=0;setViewZoom(100);viewStage.scrollLeft=viewStage.scrollTop=0;};
function syncPreviewPhoto(){
 const rs=currentLayout?pageRecords(pageIndex):[],loaded=rs.filter(r=>r?.img);
 if(currentLayout&&!loaded.includes(selectedPreviewRecord))selectedPreviewRecord=null;
 const sel=$('#previewPhoto'),offset=pageIndex*(currentLayout?.count||0);
 sel.replaceChildren(new Option('请选择或点击照片',''));
 rs.forEach((r,j)=>{if(r?.img)sel.add(new Option(`照片 ${offset+j+1} · ${r.date||""}`,String(j)));});
 sel.value=selectedPreviewRecord?String(rs.indexOf(selectedPreviewRecord)):'';
 const r=selectedPreviewRecord,disabled=!r||archiveBusy();
 ['photoLeft','photoRight','photoReset','photoMinus','photoPlus','photoZoom'].forEach(id=>$('#'+id).disabled=disabled);sel.disabled=!loaded.length||exportInProgress;
 $('#photoZoom').value=Math.round((r?.zoom||1)*100);$('#photoZoomLabel').textContent=$('#photoZoom').value+'%';
}
function setSelection(r){selectedPreviewRecord=r?.img&&records.includes(r)?r:null;}
function choosePreviewPhoto(r){if(archiveBusy())return;setSelection(r);if(selectedPreviewRecord&&getPageCapacity()){const p=Math.floor(records.indexOf(selectedPreviewRecord)/getPageCapacity());if(pageIndex!==p){pageIndex=p;ensureCurrentPageRecords();buildSlots();}}gradeSyncControls(true);draw();}
function reconcileSelection(){const local=(currentLayout?pageRecords(pageIndex):records).filter(r=>r?.img);if(!local.includes(selectedPreviewRecord))setSelection(local[0]||null);}
function syncUnified(){const list=records.filter(r=>r.img),sel=$('#uPhoto'),sig=JSON.stringify(list.map(r=>[records.indexOf(r),r.file?.name]));if(sel.dataset.sig!==sig){sel.replaceChildren(new Option(list.length?'选择照片':'尚未导入照片',''));for(const r of list)sel.add(new Option('照片 '+(records.indexOf(r)+1)+' · '+r.file.name,String(records.indexOf(r))));sel.dataset.sig=sig;}const i=list.indexOf(selectedPreviewRecord);sel.value=i>=0?String(records.indexOf(selectedPreviewRecord)):'';sel.disabled=!list.length||archiveBusy();$('#uPrev').disabled=i<=0||archiveBusy();$('#uNext').disabled=i<0||i>=list.length-1||archiveBusy();$('#uDetail').disabled=i<0||archiveBusy();}

$('#previewPhoto').onchange=e=>choosePreviewPhoto(e.target.value===''?null:pageRecords(pageIndex)[Number(e.target.value)]);
viewCanvas.addEventListener('click',e=>{
 if(archiveBusy()||!currentLayout||$('#workflowScroll').dataset.tool76==='copy')return;
 const rect=viewCanvas.getBoundingClientRect(),theta=viewRotation*Math.PI/180,dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2);
 const scale=parseFloat(viewCanvas.style.width)/viewCanvas.width;if(!scale)return;
 const px=(Math.cos(theta)*dx+Math.sin(theta)*dy)/scale+viewCanvas.width/2,py=(-Math.sin(theta)*dx+Math.cos(theta)*dy)/scale+viewCanvas.height/2;
 const L=currentLayout,mm=25.4/sheetPreviewPpi,a=(Number(calibration.angle)||0)*Math.PI/180,s=Math.max(.95,Math.min(1.05,Number(calibration.scale)||1));
 const x0=px*mm-L.PW/2-calibration.dx,y0=py*mm-L.PH/2-calibration.dy;
 const x=(Math.cos(a)*x0+Math.sin(a)*y0)/s+L.PW/2,y=(-Math.sin(a)*x0+Math.cos(a)*y0)/s+L.PH/2;
 const cards=centeredCardsForPage(pageIndex),rs=pageRecords(pageIndex),j=cards.findIndex((c,i)=>c&&rs[i]?.img&&x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h);
 if(j>=0)choosePreviewPhoto(rs[j]);
});
function editPreviewPhoto(action,value){
 const r=selectedPreviewRecord;if(archiveBusy()||!r?.img)return;
 if(action==='rotate'){r.rotate=(frameRotationForRecord(r)+value+360)%360;r.autoRotate=false;}
 if(action==='zoom')r.zoom=Math.max(1,Math.min(2.5,value/100));
 if(action==='reset'){r.rotate=0;r.autoRotate=true;r.zoom=1;r.dx=0;r.dy=0;}
 const i=records.indexOf(r),slot=$('#photoSlots').querySelector(`[data-slot="${i}"]`);
 if(slot){for(const [key,v] of Object.entries({rotate:r.autoRotate?'auto':r.rotate,zoom:Math.round(r.zoom*100),dx:Math.round(r.dx*100),dy:Math.round(r.dy*100)})){const input=slot.querySelector(`[data-${key}]`);if(input)input.value=v;}const z=slot.querySelector('[data-zv]');if(z)z.textContent=Math.round(r.zoom*100)+'%';}
 draw();
}
$('#photoLeft').onclick=()=>editPreviewPhoto('rotate',-90);$('#photoRight').onclick=()=>editPreviewPhoto('rotate',90);$('#photoReset').onclick=()=>editPreviewPhoto('reset');
$('#photoZoom').oninput=e=>editPreviewPhoto('zoom',Number(e.target.value));$('#photoMinus').onclick=()=>editPreviewPhoto('zoom',Number($('#photoZoom').value)-10);$('#photoPlus').onclick=()=>editPreviewPhoto('zoom',Number($('#photoZoom').value)+10);
// Native details preserve existing controls and their listeners; store category state only.
const FOLD_KEY='instant_film_v29_folds';let foldStates={};try{foldStates=JSON.parse(testStorage86.getItem(FOLD_KEY)||'{}')||{};}catch(e){}
function foldContainer(node,key,defaultOpen,headClass='itemHead'){
 if(node.querySelector(':scope > details.foldGroup,:scope > details.slotFold'))return;
 const head=node.querySelector(':scope > .'+headClass);if(!head)return;
 const details=document.createElement('details');details.className=headClass==='slotHead'?'slotFold':'foldGroup';details.dataset.foldKey=key;
 const summary=document.createElement('summary'),body=document.createElement('div');body.className='foldBody';
 const children=[...node.childNodes];summary.append(head);for(const child of children)if(child!==head)body.append(child);details.append(summary,body);node.append(details);
 details.open=Object.prototype.hasOwnProperty.call(foldStates,key)?!!foldStates[key]:defaultOpen;
 details.addEventListener('toggle',()=>{foldStates[key]=details.open;try{testStorage86.setItem(FOLD_KEY,JSON.stringify(foldStates));}catch(e){}});
}
function foldSlots(){for(const node of $$('#photoSlots > .slot'))foldContainer(node,'slot-'+node.dataset.slot,Number(node.dataset.slot)===pageIndex*(currentLayout?.count||1),'slotHead');}
function initFolds(){
 const panels=[...document.querySelectorAll('.controls > section.box')];
 const keys=['film-size','paper-size','batch','project','print-log','calibration','output','photos'];
 const photoPanel=panels[panels.length-1];
 // Inner sections first, then outer sections; all controls retain identity.
 if(photoPanel){const subs=[...photoPanel.querySelectorAll(':scope > div.box')];subs.forEach((node,i)=>foldContainer(node,['batch-rotate','caption','frame','film-look','grade'][i]||'photo-sub-'+i,false));}
 panels.forEach((node,i)=>foldContainer(node,keys[i]||'group-'+i,false));
 const bar=document.createElement('div');bar.className='foldActions';bar.innerHTML='<button class="minor" type="button" id="expandGroups">展开所有分类</button><button class="minor" type="button" id="collapseGroups">收起所有分类</button>';
 document.querySelector('.controls > .secHead').after(bar);
 $('#expandGroups').onclick=()=>$$('.controls details.foldGroup,.controls details.slotFold,.controls details.collapse,.controls details.gradeGroup').forEach(d=>d.open=true);
 $('#collapseGroups').onclick=()=>$$('.controls details.foldGroup,.controls details.slotFold,.controls details.collapse,.controls details.gradeGroup').forEach(d=>d.open=false);
}
// V29 quick mobile editor
let gradeTarget=null,gradeTimer=null;
function gradeTargetRecord(){return gradeTarget&&records.includes(gradeTarget)&&gradeTarget.img?gradeTarget:null;}
function gradeSyncControls(force=false){const select=$('#gradePhoto');const loaded=currentLayout?pageRecords(pageIndex).filter(r=>r?.img):[],next=loaded.includes(selectedPreviewRecord)?selectedPreviewRecord:loaded[0]||null,signature=loaded.map(r=>records.indexOf(r)+':'+r.file?.name).join('|');if(select.dataset.signature!==signature){select.replaceChildren(new Option(loaded.length?'选择照片':'先导入照片',''));for(const r of loaded)select.add(new Option('照片 '+(records.indexOf(r)+1),String(records.indexOf(r))));select.dataset.signature=signature;force=true;}if(next!==gradeTarget){gradeTarget=next;force=true;}select.value=next?String(records.indexOf(next)):'';
if(!force&&document.activeElement?.closest('#quickEditor'))return;const p=next?.adjustments||cleanGrade();for(const k of Object.keys(GRADE_FIELDS)){$('#grade-'+k).value=p[k];$('#grade-value-'+k).textContent=k==='exposure'?Number(p[k]).toFixed(1):p[k];}$('#quickFilm').value=next?.filmPreset||'original';$('#quickStrength').value=next?.filmStrength??75;$('#quickStrengthV').textContent=$('#quickStrength').value+'%';$('#quickFrame').value=next?.frameStyle||'classic';$('#quickCaption').value=next?.captionMode==='title'?next.captionText:'';$('#gradeTargetStatus').textContent=next?'正在编辑第 '+(records.indexOf(next)+1)+' 张照片':'先导入照片即可开始。';for(const el of $$('#quickEditor select,#quickEditor input,#quickAll,#gradeReset,#quickCaptionApply,#quickCaptionClear'))el.disabled=!next;}
function quickJump(el){if(!el)return;const own=el.querySelector(':scope > details.foldGroup,:scope > details.slotFold');if(own)own.open=true;let p=el;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}el.scrollIntoView({block:'start',behavior:'smooth'});}
function quickUpdate(fn){const r=gradeTargetRecord();if(!r||archiveBusy())return;fn(r);buildSlots();gradeSyncControls(true);draw();}
function gradeScheduleDraw(){clearTimeout(gradeTimer);gradeTimer=setTimeout(()=>{if(!exportInProgress&&!isProjectWorking){try{draw();}catch(e){msg('预览失败：'+e.message);}}},100);}
function initGradeUI(){ $('#gradeBasic').innerHTML=Object.entries(GRADE_FIELDS).map(([k,[name,min,max,step]])=>`<div class="gradeField"><label for="grade-${k}">${name}<output id="grade-value-${k}">0</output></label><input type="range" id="grade-${k}" data-grade="${k}" min="${min}" max="${max}" step="${step}" value="0"></div>`).join('');$('#quickFilm').replaceChildren(...Object.entries(FILM_LOOKS).map(([k,v])=>new Option(v.name,k)));$('#quickFrame').replaceChildren(...Object.entries(FRAME_STYLES).map(([k,v])=>new Option(v.name,k)));
$('#gradePhoto').onchange=()=>{if($('#gradePhoto').value!=='')choosePreviewPhoto(records[Number($('#gradePhoto').value)]);};for(const el of $$('#gradeBasic [data-grade]'))el.oninput=()=>{const r=gradeTargetRecord();if(!r||archiveBusy())return;r.adjustments[el.dataset.grade]=Number(el.value);$('#grade-value-'+el.dataset.grade).textContent=el.value;gradeScheduleDraw();};
$('#quickFilm').onchange=e=>quickUpdate(r=>r.filmPreset=e.target.value);$('#quickStrength').oninput=e=>{const r=gradeTargetRecord();if(!r||archiveBusy())return;r.filmStrength=Number(e.target.value);$('#quickStrengthV').textContent=e.target.value+'%';gradeScheduleDraw();};$('#quickStrength').onchange=()=>buildSlots();$('#quickFrame').onchange=e=>quickUpdate(r=>r.frameStyle=e.target.value);
$('#quickCaptionApply').onclick=()=>{const v=$('#quickCaption').value.trim();if(v)quickUpdate(r=>{r.captionMode='title';r.captionText=v;});};$('#quickCaptionClear').onclick=()=>quickUpdate(r=>{r.captionMode='none';r.captionText='';});$('#gradeReset').onclick=()=>quickUpdate(r=>{r.adjustments=cleanGrade();r.filmPreset='original';r.filmStrength=75;r.filmGrain=18;r.lutId='';r.lutStrength=100;});
$('#quickAll').onclick=()=>{const r=gradeTargetRecord();if(!r||archiveBusy())return;for(const x of records.filter(x=>x.file)){x.adjustments=cleanGrade(r.adjustments);for(const k of ['filmPreset','filmStrength','filmGrain','lutId','lutStrength'])x[k]=r[k];}buildSlots();draw();msg('已套用本张色彩到全部照片。');};
$('#quickImport').onclick=$('#dockImport').onclick=()=>{if(!archiveBusy())$('#batchInput').click();};$('#quickPreview').onclick=$('#dockPreview').onclick=()=>quickJump($('.preview'));$('#dockEdit').onclick=()=>quickJump($('#quickEditor'));$('#dockExport').onclick=()=>quickJump($('#quickPng'));$('#quickLut').onclick=()=>quickJump($('#lutUpload'));$('#quickMore').onclick=()=>quickJump($('#paperType'));$('#quickPng').onclick=()=>{if($('#pngBtn').disabled)msg('请先导入照片并确认排版安全。');else $('#pngBtn').click();};$('#quickPdf').onclick=()=>{if($('#pdfBtn').disabled)msg('请先导入照片并确认排版安全。');else $('#pdfBtn').click();};}
