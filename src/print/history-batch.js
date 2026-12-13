// V77–V82: focused panels, visual choices, canvas manipulation and edit recovery.
let canvasOpen82=null,canvasRefresh82=null,restoringPrint82=false;
const printHist82=new WeakMap(),printKeys82=['date','captionMode','captionText','frameTitle','numberReplacement','stamp66','zoom','dx','dy','rotate','autoRotate','flipH','flipV','cardOrient','filmPreset','filmStrength','filmGrain','lutId','lutStrength','adjustments','frameStyle','borderColor','fontStyle'];
function copyKeys82(r,keys){return JSON.parse(JSON.stringify(Object.fromEntries(keys.map(k=>[k,r[k]]))));}
// Serialize history once per comparison. Only copied effect values need a deep copy.
function printSnapshot82(r){
 return JSON.stringify(Object.fromEntries(printKeys82.map(k=>[k,r[k]])));
}
function printState82(r){let h=printHist82.get(r);if(!h||h.file!==r.file){h={file:r.file,last:printSnapshot82(r),undo:[],redo:[],at:0,group:null};printHist82.set(r,h);}return h;}
let gestureGroup82=null,groupTimer82=0;
function closeHistoryGroup82(){gestureGroup82=null;clearTimeout(groupTimer82);}
function recordPrint82(r,group=null,now=Date.now()){const h=printState82(r),next=printSnapshot82(r);if(next===h.last)return false;const merge=group&&h.group===group&&now-h.at<1800;if(!merge){h.undo.push(h.last);if(h.undo.length>30)h.undo.shift();}h.redo=[];h.last=next;h.at=now;h.group=group;return true;}
function observePrint82(){if(restoringPrint82||archiveBusy())return;for(const r of records){if(!r.img)continue;recordPrint82(r,r===selectedPreviewRecord?gestureGroup82:null);}}
function canPrint82(redo){const r=selectedPreviewRecord;if(!r?.img)return false;const h=printState82(r);return (redo?h.redo:h.undo).length>0;}
function travelPrint82(redo){const r=selectedPreviewRecord;if(!r?.img||archiveBusy())return;const h=printState82(r),src=redo?h.redo:h.undo,dst=redo?h.undo:h.redo;if(!src.length)return;closeHistoryGroup82();const next=src.pop();dst.push(h.last);Object.assign(r,JSON.parse(next));h.last=next;h.group=null;restoringPrint82=true;try{buildSlots();draw();}finally{restoringPrint82=false;}canvasRefresh82?.();msg(redo?'已重做当前照片':'已撤销当前照片');}
function framePoint82(x,y,cx,cy,a,w,h){const dx=x-cx,dy=y-cy,co=Math.cos(a),si=Math.sin(a);return {x:(dx*co+dy*si)/w+.5,y:(-dx*si+dy*co)/h+.5};}
function clamp82(x,a,b){return Math.min(b,Math.max(a,x));}
function cropMove82(start,dx,dy,zoom,iw,ih,pw,ph){const sc=Math.max(pw/iw,ph/ih),oldX=Math.max(0,iw*sc*start.zoom-pw),oldY=Math.max(0,ih*sc*start.zoom-ph),newX=Math.max(0,iw*sc*zoom-pw),newY=Math.max(0,ih*sc*zoom-ph);return {zoom,dx:newX>.0001?clamp82((start.dx*oldX-2*dx)/newX,-1,1):0,dy:newY>.0001?clamp82((start.dy*oldY-2*dy)/newY,-1,1):0};}
function nextPrintTool106(key){return ({stamp:'text',text:'font',font:'output'})[key]||null;}
const BATCH_EFFECTS107=[
 {key:'frame',label:'相框样式',fields:['frameStyle']},
 {key:'border',label:'边框颜色',fields:['borderColor']},
 {key:'look',label:'胶片滤镜与 LUT',fields:['filmPreset','filmStrength','filmGrain','lutId','lutStrength']},
 {key:'grade',label:'基础调色',fields:['adjustments']},
 {key:'stamp',label:'印戳图案与文字',fields:['numberReplacement','stamp66']},
 {key:'caption',label:'相框标题与纪念文字',fields:['captionMode','captionText','frameTitle']},
 {key:'font',label:'统一字体',fields:['fontStyle']}
];
function batchKeys107(keys){const wanted=new Set(keys);return [...new Set(BATCH_EFFECTS107.filter(x=>wanted.has(x.key)).flatMap(x=>x.fields))];}
function batchTargets107(list,source,mode,selected){return list.filter(r=>r?.img&&r!==source&&(mode==='all'||selected.has(r)));}
function initCanvasUX82(){
 const head=$('#pinnedPreview'),scroll=$('#workflowScroll'),root=$('.container'),dock=$('.canvasDock76'),strip=$('.photoStrip76');
 if(!canvasOpen82||!dock||!strip)return;
 const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
 const button=(txt,fn,cls='minor')=>{const b=node('button',cls,txt);b.type='button';b.onclick=fn;return b;};
 const open=k=>canvasOpen82(k),choice=k=>$('.currentPhotoSlot [data-choice46="'+k+'"]');
 function historyGroup(e){if(archiveBusy())return;const el=e.target.closest?.('input,select,textarea');if(!el||el.type==='file'||el.type==='checkbox'||el.tagName==='SELECT'){closeHistoryGroup82();return;}if(gestureGroup82?.el!==el)gestureGroup82={el};clearTimeout(groupTimer82);groupTimer82=setTimeout(closeHistoryGroup82,1500);}
 document.addEventListener('input',historyGroup,true);document.addEventListener('pointerdown',e=>{closeHistoryGroup82();},true);

 // V77: task-specific tools and direct entry to frame text. Only common actions on primary dock.
 const extras=node('div','contextExtras82');const next=button('',()=>{const k=scroll.dataset.tool76,target=nextPrintTool106(k);if(target&&!archiveBusy())open(target);});next.hidden=true;const help=button('使用提示',()=>{const on=!hint.hidden;hint.hidden=on;help.setAttribute('aria-expanded',String(!on));});help.setAttribute('aria-expanded','false');
 const hint=node('p','hint82');hint.hidden=true;help.textContent='提示';
 help.setAttribute('aria-label','查看当前工具的使用提示');
 extras.append(next,help);
 $('.context76').append(extras);
 $('.context76').after(hint);
 const hints={crop:'拖动照片调整位置；放大后可移动更多。',frame:'选择喜欢的相框样式，再选择纸色与尺寸。',filter:'选择滤镜立即预览，强度和基础调色可按需微调。',text:'分别编辑相框标题、日期和纪念文字，下一步可统一相框与印戳字体。',frameText:'相框标题、日期、纪念文字独立编辑。',stamp:'先选择图案与印戳文字，再编辑相框标题、日期与纪念文字，最后统一字体。',font:'统一相框标题、日期、纪念文字和印戳字体；选择后保留面板以便比较。',stampSticker:'当前照片没有相框印戳区，可添加独立旅行印戳贴纸。',layout:'先选择模板和比例，再调整背景与相框。',pen:'在照片上直接手写，撤销可恢复上一笔。',sticker:'选择贴纸后直接拖动，选中后可调整大小。',output:'确认照片与输出尺寸后保存或打印。',batch:'此处修改多张照片，请先确认范围。',more:'照片管理、项目保存、批量操作及设置。',all:'完整工具保留原来的功能分类。'};
 function contextState(){const k=scroll.dataset.tool76||'idle';if(extras.dataset.lastTool!==k){extras.dataset.lastTool=k;hint.hidden=true;help.setAttribute('aria-expanded','false');}extras.hidden=['idle','copy','more','output','all'].includes(k)||!root.classList.contains('hasPhoto76');const target=nextPrintTool106(k);next.hidden=!target;next.disabled=archiveBusy();next.textContent=target?({text:'文字 →',font:'字体 →',output:'打印 →'})[target]:'';hint.textContent=hints[k]||'';help.hidden=!hints[k];if(extras.hidden)hint.hidden=true;}
 // V78: real font samples + frame samples drawn through the actual frame metadata renderer.
 const previewed=new WeakSet();
 function visualSelect(el,kind){
  if(!el||previewed.has(el))return;previewed.add(el);const bank=node('div','visualBank82 '+(kind==='font'?'fontBank82':'frameBank82'));bank.setAttribute('role','group');bank.setAttribute('aria-label',kind==='font'?'选择文字字体':'选择相框样式');
  for(const opt of el.options){const key=opt.value,b=button('',()=>{if(archiveBusy()||el.disabled||!el.isConnected||(!el.id&&!recordForControl109(el)))return;el.value=key;el.dispatchEvent(new Event(el.id?'input':'change',{bubbles:true}));mark();},'visualChoice82');b.dataset.value82=key;
   if(kind==='font'){const sample=node('span','fontSample82','山间 12.03');const resolved=key==='auto'?resolveStampFont71(cleanStamp66({}),{fontStyle:'auto'},selectedPreviewRecord?.frameStyle,true):key;sample.style.fontFamily=FONT_FAMILIES[resolved]||FONT_FAMILIES.mono;sample.style.fontWeight=handwriting104(resolved)?400:600;b.append(sample);b.addEventListener('pointerenter',()=>fontTasks72(resolved,'山间 12.03'));if(key===el.value)fontTasks72(resolved,'山间 12.03');else if(typeof IntersectionObserver!=='undefined'){const watch=new IntersectionObserver(entries=>{if(!b.isConnected||entries.some(e=>e.isIntersecting)){watch.disconnect();if(b.isConnected)fontTasks72(resolved,'山间 12.03');}});watch.observe(b);}}
   else{const c=node('canvas','frameSample82');c.width=148;c.height=196;const f={w:54,h:72,photoX:4,photoY:5,imgW:46,imgH:49,native:'portrait'},sc=c.width/f.w,t=c.getContext('2d'),rr={date:'2026.12.03',captionMode:'title',captionText:'山间',numberReplacement:'none',frameStyle:key,borderColor:'white',fontStyle:'auto'};
    t.fillStyle='#f8f5ee';t.fillRect(0,0,c.width,c.height);t.fillStyle='#89978b';t.fillRect(4*sc,5*sc,46*sc,49*sc);t.fillStyle='#657d70';t.beginPath();t.moveTo(4*sc,54*sc);t.lineTo(25*sc,17*sc);t.lineTo(50*sc,54*sc);t.fill();
    const old=[ctx,renderPpi,calibration];ctx=t;renderPpi=sc*25.4;calibration={scale:1,dx:0,dy:0,angle:0};try{drawBottomStyleNative(f,rr,key,0,0,true);}finally{[ctx,renderPpi,calibration]=old;}b.append(c);}
   b.append(node('span','visualLabel82',opt.textContent.replace(/^\d+\s*/,'')));bank.append(b);}
  function mark(){for(const b of bank.children)b.setAttribute('aria-pressed',String(b.dataset.value82===el.value));}
  el.classList.add('visualNative82');el.tabIndex=-1;el.setAttribute('aria-hidden','true');el.after(bank);el.addEventListener('change',mark);el.addEventListener('input',mark);mark();
 }
 function visualRefresh(){
  const k=scroll.dataset.tool76;
  // The standalone frame panel already owns its swatches. Avoid rendering hidden duplicates.
  if(k==='all')for(const el of document.querySelectorAll('.currentPhotoSlot [data-framestyle]'))visualSelect(el,'frame');
  if(k==='font'||k==='all')for(const el of document.querySelectorAll('.currentPhotoSlot [data-fontstyle]'))visualSelect(el,'font');
 }

 // Physical drag / pinch in crop mode; coordinates follow the preview's rotation.
 const c=$('#sharedPhotoCanvas'),pointers=new Map();let drag=null,suppressClick=false,raf=0;
 function local(e){const b=c.getBoundingClientRect(),p=framePoint82(e.clientX,e.clientY,b.left+b.width/2,b.top+b.height/2,sharedViewAngle*Math.PI/180,Math.max(1,c.clientWidth),Math.max(1,c.clientHeight)),r=selectedPreviewRecord,f=film(),native=sharedFrameMode(r)===f.native;return {x:p.x*(native?f.w:f.h),y:p.y*(native?f.h:f.w)};}
 function center(){const a=[...pointers.values()];return a.length===1?{...a[0],d:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};}
 function startDrag(){const r=selectedPreviewRecord;if(!r?.img||!pointers.size)return;const f=film(),mode=sharedFrameMode(r),native=mode===f.native,pw=native?f.imgW:f.imgH,ph=native?f.imgH:f.imgW,rot=effectivePhotoRotation(r,pw,ph,mode),q=rot%180!==0;drag={r,base:{zoom:r.zoom,dx:r.dx,dy:r.dy},center:center(),pw,ph,iw:q?r.img.naturalHeight:r.img.naturalWidth,ih:q?r.img.naturalWidth:r.img.naturalHeight};}
 c.addEventListener('pointerdown',e=>{if(archiveBusy()||scroll.dataset.tool76!=='crop'||!selectedPreviewRecord?.img||pointers.size>=2)return;const p=local(e),f=film(),native=sharedFrameMode(selectedPreviewRecord)===f.native,inside=native?p.x>=f.photoX&&p.x<=f.photoX+f.imgW&&p.y>=f.photoY&&p.y<=f.photoY+f.imgH:p.x>=f.photoY&&p.x<=f.photoY+f.imgH&&p.y>=f.w-f.photoX-f.imgW&&p.y<=f.w-f.photoX;if(!inside&&!pointers.size)return;if(!pointers.size){closeHistoryGroup82();gestureGroup82={};suppressClick=false;}pointers.set(e.pointerId,p);c.setPointerCapture(e.pointerId);startDrag();e.preventDefault();});
 c.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!drag)return;if(drag.r!==selectedPreviewRecord||archiveBusy()){endDrag(e);return;}pointers.set(e.pointerId,local(e));const p=center(),dx=p.x-drag.center.x,dy=p.y-drag.center.y,z=clamp82(drag.base.zoom*(p.d&&drag.center.d?p.d/drag.center.d:1),1,2.5);if(Math.hypot(dx,dy)<.25&&Math.abs(z-drag.base.zoom)<.01&&!suppressClick)return;suppressClick=true;Object.assign(drag.r,cropMove82(drag.base,dx,dy,z,drag.iw,drag.ih,drag.pw,drag.ph));if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});e.preventDefault();});
 function endDrag(e){if(!pointers.delete(e.pointerId))return;if(pointers.size){startDrag();return;}if(raf){cancelAnimationFrame(raf);raf=0;}if(drag&&suppressClick&&drag.r===selectedPreviewRecord){const rr=drag.r,slot=$('.currentPhotoSlot');for(const [key,val] of Object.entries({zoom:rr.zoom*100,dx:rr.dx*100,dy:rr.dy*100})){const el=slot?.querySelector('[data-'+key+']');if(el)el.value=Math.round(val);}const label=slot?.querySelector('[data-zv]');if(label)label.textContent=Math.round(rr.zoom*100)+'%';draw();}drag=null;closeHistoryGroup82();setTimeout(()=>suppressClick=false,300);}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,endDrag);
 c.addEventListener('click',e=>{if(suppressClick){e.stopImmediatePropagation();e.preventDefault();}},true);
 // V107: choose independent effects and target scope, with a fixed source.
 const selected=new Set(),effects=new Set(),checks=new Map();let multi=false,source107=null,targetMode107='selected';
 const panel=node('section','multiPanel82'),status=node('p','multiStatus82'),heading=node('h3','','从当前照片复制效果'),effectHead=node('h4','','1. 选择复制效果'),targetHead=node('h4','','2. 选择目标照片'),effectGrid=node('div','batchEffects107'),effectActions=node('div','multiActions82'),targetActions=node('div','multiActions82'),selectActions=node('div','multiActions82'),targetHint=node('p','filmNote'),footer=node('div','batchFooter107');
 panel.hidden=true;panel.setAttribute('aria-label','复制照片效果');status.setAttribute('role','status');
 const allEffects=button('全部效果',()=>{for(const e of BATCH_EFFECTS107)effects.add(e.key);refreshMulti();}),clearEffects=button('清空效果',()=>{effects.clear();refreshMulti();});
 effectActions.append(allEffects,clearEffects);
 for(const e of BATCH_EFFECTS107){const label=node('label','batchEffect107'),input=node('input');input.type='checkbox';input.value=e.key;input.onchange=()=>{if(input.checked)effects.add(e.key);else effects.delete(e.key);refreshMulti();};label.append(input,node('span','',e.label));checks.set(e.key,input);effectGrid.append(label);}
 const allTarget=button('全部其他照片',()=>{targetMode107='all';refreshMulti();}),manualTarget=button('手动选择照片',()=>{targetMode107='selected';selected.clear();refreshMulti();});
 const all=button('全选目标',()=>{targetMode107='selected';for(const r of records)if(r.img&&r!==source107)selected.add(r);refreshMulti();}),none=button('取消全选',()=>{targetMode107='selected';selected.clear();refreshMulti();});
 const apply=button('应用效果',applySelected,'primary'),finish=button('取消 / 返回',()=>setMulti(false)),note=node('p','filmNote','保留目标照片原图、裁切构图、方向、拍摄日期及拍摄参数。仅覆盖已勾选效果。');
 targetActions.append(allTarget,manualTarget);selectActions.append(all,none);footer.append(apply,finish);panel.append(heading,status,effectHead,effectActions,effectGrid,targetHead,targetActions,selectActions,targetHint,note,footer);scroll.querySelector('.context76').after(panel);
 const multiBtn=button('复制照片效果',()=>setMulti(!multi));multiBtn.id='multiToggle82';$('.moreTools76').prepend(multiBtn);
 function setMulti(on,leave=true,defaults=[]){
  if(on){if(archiveBusy()||!selectedPreviewRecord?.img||records.filter(r=>r.img).length<2){msg('请先导入至少两张照片。');return;}source107=selectedPreviewRecord;
   selected.clear();
   effects.clear();
   for(const key of defaults)if(checks.has(key))effects.add(key);
   targetMode107='selected';multi=true;open('copy');}
  else{multi=false;selected.clear();effects.clear();source107=null;if(leave&&scroll.dataset.tool76==='copy')open('idle');}
  refreshMulti();
 }
 function refreshMulti(){
  for(const r of [...selected])if(!records.includes(r)||!r.img||r===source107)selected.delete(r);
  const sourceValid=!!source107?.img&&records.includes(source107),targets=sourceValid?batchTargets107(records,source107,targetMode107,selected):[],targetSet=new Set(targets),busy=archiveBusy();
  panel.hidden=!multi;strip.classList.toggle('multi82',multi);
  if(multi){status.textContent=sourceValid?'来源：照片 '+(records.indexOf(source107)+1)+' · '+(source107.file?.name||'当前照片'):'来源照片已不可用，请重新选择。';targetHint.textContent=(targetMode107==='all'?'应用到全部其他照片':'点击缩略图选择目标')+' · '+targets.length+' 张';}
  for(const [k,el] of checks){el.checked=effects.has(k);el.disabled=busy;}
  allEffects.disabled=clearEffects.disabled=allTarget.disabled=manualTarget.disabled=all.disabled=none.disabled=busy;
  allTarget.setAttribute('aria-pressed',String(targetMode107==='all'));manualTarget.setAttribute('aria-pressed',String(targetMode107==='selected'));selectActions.hidden=targetMode107==='all';
  apply.disabled=!multi||!sourceValid||!effects.size||!targets.length||busy;apply.textContent='应用 '+effects.size+' 项效果至 '+targets.length+' 张照片';
  for(const b of strip.querySelectorAll('.photoThumb76')){b.classList.toggle('target82',multi&&targetSet.has(b._record76));b.classList.toggle('source82',multi&&b._record76===source107);b.setAttribute('aria-pressed',String(multi?(targetSet.has(b._record76)||b._record76===source107):b._record76===selectedPreviewRecord));}
  multiBtn.textContent=multi?'退出效果复制':'复制照片效果';
 }
 strip.addEventListener('click',e=>{if(!multi)return;const b=e.target.closest('.photoThumb76');if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(archiveBusy())return;const r=b._record76;if(r===source107||!r?.img)return;if(targetMode107==='all'){targetMode107='selected';selected.clear();for(const item of batchTargets107(records,source107,'all',selected))selected.add(item);}if(selected.has(r))selected.delete(r);else selected.add(r);refreshMulti();},true);
 function applySelected(){
  const src=source107,keys=batchKeys107(effects),list=batchTargets107(records,src,targetMode107,selected);
  if(!src?.img||!records.includes(src)||!list.length||!keys.length||archiveBusy())return;
  const names=BATCH_EFFECTS107.filter(e=>effects.has(e.key)).map(e=>e.label);
  if(!confirm('将当前照片的 '+names.join('、')+' 应用至 '+list.length+' 张照片？各自原图、构图、方向及日期保持不变。'))return;
  closeHistoryGroup82();
  for(const r of list){
   printState82(r);
   Object.assign(r,copyKeys82(src,keys));
   recordPrint82(r);
  }
  setMulti(false);buildSlots();draw();msg('已将 '+names.length+' 项效果应用至 '+list.length+' 张照片。可逐张撤销。');
 }
 // V82: ensure visible routes, status and touch target sizes. No destructive change on mode switching.
 const originalOpen=canvasOpen82;canvasOpen82=k=>{if(multi&&k!=='copy')setMulti(false,false);originalOpen(k);contextState();requestAnimationFrame(visualRefresh);};
 const os=syncUnified;syncUnified=function(){os();refreshMulti();contextState();};const ob=buildSlots;buildSlots=function(){ob();requestAnimationFrame(visualRefresh);};const render109=renderSharedEditor;renderSharedEditor=function(){render109();visualRefresh();};
 new MutationObserver(()=>{if(multi&&scroll.dataset.tool76!=='copy')setMulti(false,false);contextState();visualRefresh();}).observe(scroll,{attributes:true,attributeFilter:['data-tool76','data-step47']});
 // For controls handled by the original dock closure, context state follows its data attribute.
 const css=node('style');css.textContent=`
 .contextExtras82{display:flex;gap:6px;margin:0 8px 6px;justify-content:flex-end}.contextExtras82 button{min-height:44px;font-size:12px}.contextExtras82[hidden],.contextExtras82 [hidden],.hint82[hidden],.multiPanel82[hidden]{display:none!important}.hint82{margin:5px 10px 10px;color:#c9bfb4;font-size:13px;line-height:1.5}
 .visualNative82{position:absolute!important;width:1px!important;height:1px!important;min-height:0!important;opacity:0;pointer-events:none}.visualBank82{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:6px;margin:6px 0}.visualChoice82{min-width:0;min-height:48px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px;white-space:normal;background:#27292f;border:1px solid #4a4b52;border-radius:8px;color:#eee2d5}.visualChoice82[aria-pressed=true]{border:2px solid #dfc0a1;background:#43372c}.fontSample82{font-size:20px;white-space:nowrap}.visualLabel82{font-size:11px;text-align:center;line-height:1.35}.frameSample82{width:72px;height:auto;display:block}.frameBank82{grid-template-columns:repeat(auto-fit,minmax(84px,1fr))}
 body #pinnedPreview[data-tool76=crop] #sharedPhotoCanvas{touch-action:none;cursor:move}
 #workflowScroll[data-tool76=frameText] .choice46:not([data-choice46=caption]),#workflowScroll[data-tool76=frameText] :is(#filmPriority46,#batchAppearance62){display:none!important}

 #workflowScroll[data-tool76=copy] > :not(.context76):not(.multiPanel82){display:none!important}
 #workflowScroll[data-tool76=copy] .multiPanel82{max-height:none!important;overflow:visible!important;margin:4px 0;padding:12px}
 #workflowScroll[data-tool76=copy] .multiPanel82 h3{font-size:16px;margin:0 0 8px}
 #workflowScroll[data-tool76=copy] .multiPanel82 h4{font-size:14px;margin:14px 0 7px;color:#e6d6c6}
 .multiPanel82 .batchEffects107{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,138px),1fr));gap:6px;margin:8px 0}
 .multiPanel82 .batchEffect107{display:flex;align-items:center;gap:8px;min-height:44px;padding:5px 8px;box-sizing:border-box;border:1px solid #4a484a;border-radius:7px;cursor:pointer;color:#eee2d5;font-size:13px}
 .multiPanel82 .batchEffect107 input{width:18px;height:18px;flex:none;accent-color:#c9a987}
 .multiPanel82 .batchEffect107:has(input:checked),.multiPanel82 button[aria-pressed=true]{background:#493a30;border-color:#b59576;color:#f5ddc4}
 .multiPanel82 .multiActions82[hidden]{display:none!important}.multiPanel82 .multiActions82{flex-wrap:wrap}
 .multiPanel82 .batchFooter107{display:flex;flex-direction:column;gap:6px;margin-top:12px}.batchFooter107 button{min-height:44px;width:100%}
 .multiPanel82 .multiStatus82{overflow-wrap:anywhere;line-height:1.5}
  .multiPanel82{max-height:34dvh;overflow:auto;padding:7px 8px;background:#202228;border:1px solid #57504a;border-radius:9px;margin-top:4px}.multiStatus82{font-size:12px;color:#e3cbb3;margin:0 0 5px}.multiActions82{display:flex;gap:5px}.multiActions82 button{flex:1;min-height:44px;font-size:12px}.multiPanel82 select,.multiPanel82>button{width:100%;min-height:44px;margin-top:5px}.photoThumb76.target82{border:3px solid #e1be97}.photoThumb76.target82:after{content:'✓';position:absolute;left:3px;top:3px;background:#e1be97;color:#222;border-radius:50%;width:18px;height:18px;line-height:18px;font-weight:700}.photoStrip76.multi82 .source82:after{content:'源';position:absolute;left:3px;top:3px;background:#252525;color:#fff;font-size:10px;padding:2px 3px;border-radius:3px}
 .container.hasPhoto76:not(.idle76) .canvasDock76{padding-bottom:6px}.canvasActions76 button,.canvasTool76,.context76 button{min-height:44px}.canvasDock76{scrollbar-width:auto}.container.hasPhoto76 #workflowScroll[data-tool76=all] .guideHub75{display:block!important}.container.hasPhoto76:has(#workflowScroll[data-tool76=all]) .workflowShortcuts{display:flex!important}
 .container.hasPhoto76 #pinnedPreview[data-tool76=idle] .previewTools{opacity:.85}
 @media(max-width:420px){.visualBank82{grid-template-columns:repeat(2,minmax(0,1fr))}.frameBank82{grid-template-columns:repeat(3,minmax(0,1fr))}.fontSample82{font-size:18px}}
 `;document.head.append(css);contextState();refreshMulti();
 return ()=>setMulti(true,true,['frame','border']);
}

// V76: canvas-first editor, one active tool at a time, existing data/renderer retained.
