// Keep actions outside the scrolling track so they cannot obscure a thumbnail.
function revealThumbnail(strip,button){
 const track=button.parentElement;
 const vertical=strip.classList.contains('vertical91');
 const a=button.getBoundingClientRect(),b=track.getBoundingClientRect();
 if(vertical){
  if(a.top<b.top || a.bottom>b.bottom)track.scrollTop+=a.top-b.top-(b.height-a.height)/2;
 }else if(a.left<b.left || a.right>b.right){
  track.scrollLeft+=a.left-b.left-(b.width-a.width)/2;
 }
}
function initCanvasEditor76(){
 const head=$('#pinnedPreview'),scroll=$('#workflowScroll'),nav=$('.workflowShortcuts'),root=$('.container'),bar=head?.querySelector('.workflowBar');
 if(!head||!scroll||!nav||!root||!bar)return;
 const stageLabels={appearance:'相纸与外观',color:'胶片与色彩',organize:'整理当前照片',output:'排版与输出',project:'项目与备份'};
 const stageButtons=Object.fromEntries(Object.entries(stageLabels).map(([k,v])=>[k,nav.querySelector('button[aria-label="'+v+'"]')]));
 if(Object.values(stageButtons).some(x=>!x))return;
 const create=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
 const btn=(name,cls,fn)=>{const n=create('button',cls,name);n.type='button';n.onclick=fn;return n;};
 const top=create('div','canvasActions76'),save=btn('排版打印','primary canvasSave76',()=>open(active==='output'?'idle':'output')),undo=btn('撤销','minor',()=>travelPrint82(false)),redo=btn('重做','minor',()=>travelPrint82(true));
 top.append(undo,redo,save);bar.append(top);
 const strip=create('div','photoStrip76');strip.setAttribute('aria-label','照片缩略图，左右滑动切换');strip.setAttribute('role','group');head.append(strip);
 const dock=create('nav','canvasDock76');dock.setAttribute('aria-label','照片编辑工具');root.insertBefore(dock,nav);
 const context=create('header','context76'),contextName=create('strong'),scope=create('span','scope76'),close=btn('完成','minor closeTool',()=>open('idle'));
 context.append(contextName,scope,close);scroll.prepend(context);
 const moreTools=create('div','moreTools76');moreTools.hidden=true;const batchEntry=btn('整批独立设置','minor',()=>open('batch')),allEntry=btn('完整编辑工具','minor',()=>open('all'));moreTools.append(batchEntry,allEntry);context.after(moreTools);
 const toolNames={copy:'批量复制效果',crop:'构图',frame:'相框',filter:'滤镜',text:'文字',frameText:'相框日期与文字',stamp:'印戳',font:'字体',stampSticker:'旅行印戳贴纸',layout:'版式',pen:'涂鸦',sticker:'贴纸',batch:'批量修改',more:'更多',output:'排版打印',all:'全部工具'};
 const icons={crop:'<path d="M7 3v14h14M3 7h14v14"/>',frame:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><rect x="7" y="6" width="10" height="10"/><path d="M8 18h8"/>',filter:'<circle cx="12" cy="7" r="4"/><circle cx="8" cy="14" r="4"/><circle cx="16" cy="14" r="4"/>',text:'<path d="M5 5h14M12 5v14M8 19h8"/>',stamp:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m5 16 4-6 4 6m2-5h4m-4 4h4"/>',layout:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18m-8 0v10"/>',pen:'<path d="m5 19 3-8L18 2l4 4-10 10-7 3Zm3-8 4 5M15 5l4 4"/>',sticker:'<path d="M6 3h12a3 3 0 0 1 3 3v8l-7 7H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm8 18v-7h7"/><path d="M8 9h.01M15 9h.01M8 13q3 4 6 0"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'};
 icons.font='<path d="M3 19 9 5l6 14M5.2 14h7.6M16 10h5m-2.5 0v9"/>';
 const toolButtons=new Map();
 const order105=['frame','crop','filter','stamp','text','font','more'];
 for(const key of order105){const b=btn('', 'canvasTool76',()=>open(active===key?'idle':key));b.dataset.tool76=key;b.setAttribute('aria-label',toolNames[key]);b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg><span>'+toolNames[key]+'</span>';dock.append(b);toolButtons.set(key,b);}
 let active='idle',lastLoaded=false,lastSelection=null,stripSignature='',thumbCache=new WeakMap();
 function stageFor(key){return key==='filter'?'color':key==='output'?'output':key==='more'?'project':'appearance';}
 function open(key){
  if(archiveBusy())return;
  if(key==='output'&&active!=='output')msg('');
  active=key;save.textContent=key==='output'?'返回编辑':'排版打印';scroll.dataset.tool76=key;head.dataset.tool76=key;
  if(key==='idle'){if(head.dataset.view==='paper')$('#workflowViewToggle').click();}
  else{
   const stage=stageFor(key);stageButtons[stage]?.click();

   if((key==='output')!==(head.dataset.view==='paper'))$('#workflowViewToggle').click();
   if(key==='batch')$('#batchFold75').open=true;
  }
  contextName.textContent=toolNames[key]||'照片编辑';scope.textContent=['batch','copy'].includes(key)?'多张照片':key==='output'||key==='more'?'':'当前照片';
  context.hidden=key==='idle';moreTools.hidden=key!=='more';close.textContent=key==='output'||key==='more'?'返回编辑':'完成';
  for(const [k,b] of toolButtons)b.setAttribute('aria-pressed',String(k===key));
  scroll.scrollTop=0;sync76();requestAnimationFrame(()=>{openGroups();resize76();});
 }
 function openGroups(){
  if(!['crop','frame','text','frameText','stamp','font','batch','filter'].includes(active))return;
  const keys={crop:['orientation','crop'],frame:['frame','border'],text:['caption'],frameText:['caption'],stamp:['stamp'],font:['font'],filter:['look','strength','lut']}[active]||[];

  const compact=compactUI104(),wanted=initialGroups104(keys,compact);for(const k of keys){const d=k==='orientation'?$('.choice46[data-choice46=orientation]'):$('.currentPhotoSlot .choice46[data-choice46="'+k+'"]');if(d)d.open=wanted.includes(k);}
  if(active==='frame'){const d=$('#filmPriority46 details');if(d)d.open=false;}if(active==='stamp'){const picker=$('.currentPhotoSlot .stampFlow83');picker?.dispatchEvent(new Event('stampfontrefresh71'));}
 }
 function resize76(){if(!head.classList.contains('hasPhoto76'))return;if(head.dataset.view==='paper')previewSizing();else sharedViewSizing();}
 function thumbnail(r){let uri=thumbCache.get(r.img);if(uri)return uri;try{const c=document.createElement('canvas');c.width=c.height=84;const t=c.getContext('2d'),w=r.img.naturalWidth,h=r.img.naturalHeight,k=Math.max(84/w,84/h);t.drawImage(r.img,(84-w*k)/2,(84-h*k)/2,w*k,h*k);uri=c.toDataURL('image/jpeg',.78);c.width=c.height=1;thumbCache.set(r.img,uri);return uri;}catch(e){return r.url||'';}}
 function sync76(){
  syncRemovalNotice();
  const list=records.filter(r=>r.img),has=list.length>0,selection=selectedPreviewRecord;
  head.classList.toggle('hasPhoto76',has);root.classList.toggle('hasPhoto76',has);root.classList.toggle('idle76',has&&active==='idle');root.classList.toggle('editing76',has&&active!=='idle');moreTools.hidden=!has||active!=='more';dock.hidden=!has;strip.hidden=!has;top.hidden=!has;undo.hidden=redo.hidden=false;if(['frame','crop','filter','stamp','text','font','frameText','all'].includes(active)){const i=list.indexOf(selection);scope.textContent=i>=0?'当前照片 '+(i+1)+'/'+list.length:'未选中照片';}
  if(!has){
   if(lastLoaded){
    active='idle';
    head.dataset.tool76=scroll.dataset.tool76='idle';
    context.hidden=true;moreTools.hidden=true;
    stageButtons.appearance.click();
   }
   save.textContent='排版打印';lastLoaded=false;lastSelection=null;stripSignature='';strip.replaceChildren();
   return;
  }
  if(!lastLoaded){lastLoaded=true;if(head.dataset.view==='paper')requestAnimationFrame(()=>{if(active==='idle'&&head.dataset.view==='paper')$('#workflowViewToggle').click();});}
  for(const [k,b] of toolButtons){b.disabled=archiveBusy();b.setAttribute('aria-pressed',String(active===k));}
  save.disabled=archiveBusy();undo.disabled=archiveBusy()||!canPrint82(false);redo.disabled=archiveBusy()||!canPrint82(true);
  const sig=list.map(r=>records.indexOf(r)+':'+(r.url||r.file?.name||'')).join('|');
  if(sig!==stripSignature){
   stripSignature=sig;
   const track=create('div','thumbTrack');
   for(const [i,r] of list.entries()){
    const button=btn('','photoThumb76',()=>{
     if(active==='copy'||archiveBusy())return;
     choosePreviewPhoto(r);
     if(!compactUI104())requestAnimationFrame(openGroups);
    });
    button._record76=r;
    button.setAttribute('aria-label','选择第 '+(i+1)+' 张照片');
    const image=create('img');
    image.src=thumbnail(r);
    image.alt='';
    image.draggable=false;
    button.append(image,create('span','thumbIndex76',String(i+1)),create('span','thumbSize'));
    track.append(button);
   }
   const add=btn('＋','thumbAdd76',()=>$('#frontImport').click());
   add.setAttribute('aria-label','添加照片');
   const remove=btn('移除','minor thumbRemove110',removeCurrent110);
   remove.setAttribute('aria-label','移除当前照片');
   strip.replaceChildren(add,track,remove);
  }
  let selectedButton;
  for(const button of strip.querySelectorAll('.photoThumb76')){
   const label=PRINT_LABELS[sizeKeyOf(button._record76)],badge=button.querySelector('.thumbSize');
   if(badge.textContent!==label){
    badge.textContent=label;
    button.setAttribute('aria-label','选择第 '+(list.indexOf(button._record76)+1)+' 张照片，'+label);
   }
   if(button._record76===selection)selectedButton=button;
   button.setAttribute('aria-pressed',String(button._record76===selection));
   button.disabled=archiveBusy();
  }
  const remove=strip.querySelector('.thumbRemove110');
  remove.disabled=archiveBusy()||!selection?.img||records.some(r=>r.file&&!r.img);
  remove.hidden=active==='copy';
  strip.querySelector('.thumbAdd76').hidden=active==='copy';
  if(lastSelection!==selection){
   lastSelection=selection;
   if(selectedButton)revealThumbnail(strip,selectedButton);
   requestAnimationFrame(()=>{if(active==='frame'||!compactUI104())openGroups();});
  }
 }
 // A click in the physical metadata band is a direct editing shortcut. Inverse preview rotation accounts for landscape photos.
 $('#sharedPhotoCanvas').addEventListener('click',e=>{
  if(archiveBusy()||active==='copy'||!selectedPreviewRecord?.img||head.dataset.view!=='frame')return;
  const c=e.currentTarget,b=c.getBoundingClientRect(),q=sharedViewAngle*Math.PI/180,w=c.clientWidth,h=c.clientHeight;
  if(!w||!h)return;const dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height/2),nx=(dx*Math.cos(q)+dy*Math.sin(q))/w+.5,ny=(-dx*Math.sin(q)+dy*Math.cos(q))/h+.5;
  const f=filmOf(selectedPreviewRecord),native=sharedFrameMode(selectedPreviewRecord)===f.native,fx=native?nx*f.w:(1-ny)*f.w,fy=native?ny*f.h:nx*f.h;
  if(fx<0||fx>f.w||fy<0||fy>f.h)return;
  if(f.photoY+f.imgH>=f.h-.05){if(active==='idle')open('crop');return;}
  if(fy>=f.photoY+f.imgH)open(TRAVEL_STAMPS64[selectedPreviewRecord.numberReplacement]&&fx>=frameRows103(f,selectedPreviewRecord,selectedPreviewRecord.frameStyle,true).stamp.x?'stamp':'text');else if(active==='idle')open('crop');
 });
 const oldSync=syncUnified;syncUnified=function(){oldSync();observePrint82();sync76();};

 // Old shortcut navigation remains reachable under More; open a full view for legacy jumps.
 const oldJump=quickJump;quickJump=function(el){if(el&&root.classList.contains('hasPhoto76')&&active==='idle'){active='all';head.dataset.tool76=scroll.dataset.tool76='all';contextName.textContent='全部工具';context.hidden=false;sync76();}oldJump(el);};
 const css=create('style');css.textContent=`
 .moreTools76[hidden],.canvasDock76[hidden],.photoStrip76[hidden],.canvasActions76[hidden],.context76[hidden],.canvasTool76[hidden],.canvasActions76 button[hidden]{display:none!important}
 .container.hasPhoto76 .workflowShortcuts{display:none!important}.container:not(.hasPhoto76) .canvasDock76{display:none!important}
 .container.hasPhoto76 #pinnedPreview .workflowSelect{display:none!important}.container.hasPhoto76 #pinnedPreview .creativeAccess56{display:none!important}
 .container.hasPhoto76 #pinnedPreview .workflowBar{min-height:44px;gap:6px}.container.hasPhoto76 #pinnedPreview .releaseBrand{font-size:12px}.container.hasPhoto76 #workflowCount{font-size:11px}
 .canvasActions76{display:flex;gap:4px;flex:none;align-items:center}.canvasActions76 button{min-height:40px;padding:5px 8px;font-size:12px}.canvasSave76{min-width:52px}
 .photoStrip76{display:flex;align-items:center;gap:6px;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;padding:5px 2px;position:relative;min-width:0;overscroll-behavior-x:contain}
 .photoThumb76,.thumbAdd76{flex:0 0 49px;width:49px;height:53px;min-height:49px;position:relative;padding:2px;border:1px solid #4b4b50;border-radius:7px;background:#24262c;color:#ddd}.photoThumb76 img{width:100%;height:100%;object-fit:cover;border-radius:4px;display:block}.photoThumb76[aria-pressed=true]{border:2px solid #e0c3a6}.thumbIndex76{position:absolute;bottom:3px;right:4px;background:#161616c9;color:white;border-radius:3px;padding:1px 4px;font-size:10px}.thumbAdd76{font-size:23px}
 .canvasDock76{display:flex;flex:none;overflow-x:auto;overscroll-behavior-x:contain;gap:3px;padding:5px 2px max(5px,env(safe-area-inset-bottom,0px));background:#191a1f;border-top:1px solid #45434a;scrollbar-width:thin}
 .canvasTool76{flex:1 0 54px;min-width:54px;min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:5px 3px;border:1px solid transparent;background:transparent;color:#bcb9b2;border-radius:9px;font-size:11px;white-space:nowrap}.canvasTool76 svg{width:23px;height:23px}.canvasTool76[aria-pressed=true]{background:#493a30;color:#f0d4b9;border-color:#8f7158}
 .moreTools76{display:flex;gap:8px;margin:5px 10px 8px}.moreTools76 button{flex:1;min-height:44px;white-space:normal;font-size:13px}
 .context76{position:sticky;top:0;z-index:4;background:#1b1d22;display:flex;align-items:center;gap:8px;padding:7px 9px;border-bottom:1px solid #45434a;margin-bottom:7px}.context76 strong{font-size:16px;color:#eee2d5}.scope76{font-size:11px;color:#bcb5ad;flex:1}.context76 button{min-height:44px;color:#f0d0af}
 .container.hasPhoto76 #workflowScroll:not([data-tool76=more]):not([data-tool76=output]):not([data-tool76=all]) .guideHub75{display:none!important}
 .container.idle76 #workflowScroll{display:none!important}.container.idle76 #pinnedPreview{flex:1;min-height:0;display:flex;flex-direction:column}.container.idle76 #pinnedPreview #sharedPhotoStage,.container.idle76 #pinnedPreview #dViewStage{flex:1;min-height:80px;height:auto;max-height:none}
 .container.editing76 #pinnedPreview #sharedPhotoStage,.container.editing76 #pinnedPreview #dViewStage{height:clamp(100px,31dvh,340px)}
 .container.hasPhoto76 #pinnedPreview .previewTools button{min-height:36px}
 #workflowScroll[data-tool76=crop] :is(#filmPriority46,#batchAppearance62),#workflowScroll[data-tool76=text] :is(#filmPriority46,#batchAppearance62),#workflowScroll[data-tool76=stamp] :is(#filmPriority46,#batchAppearance62),#workflowScroll[data-tool76=font] :is(#filmPriority46,#batchAppearance62),#workflowScroll[data-tool76=frame] #batchAppearance62,#workflowScroll[data-tool76=batch] :is(#filmPriority46,#flowEdit){display:none!important}
 #workflowScroll[data-tool76=crop] .choice46:not(:is([data-choice46=crop],[data-choice46=orientation])),#workflowScroll[data-tool76=frame] .choice46:not(:is([data-choice46=frame],[data-choice46=border])),#workflowScroll[data-tool76=text] .choice46:not([data-choice46=caption]),#workflowScroll[data-tool76=font] .choice46:not([data-choice46=font]),#workflowScroll[data-tool76=stamp] .choice46:not([data-choice46=stamp]){display:none!important}
 #workflowScroll:is([data-tool76=crop],[data-tool76=frame],[data-tool76=filter],[data-tool76=text],[data-tool76=stamp],[data-tool76=font],[data-tool76=layout],[data-tool76=pen],[data-tool76=sticker]) #flowEdit>h2,#workflowScroll:is([data-tool76=layout],[data-tool76=text],[data-tool76=pen],[data-tool76=sticker]) #flowOutput>h2{display:none}
 @media(max-width:420px){.container.hasPhoto76 #pinnedPreview .releaseBrand{display:none}.canvasActions76 button{font-size:11px;padding:4px 6px}.canvasTool76{flex-basis:48px;min-width:48px}}
 @media(max-height:520px) and (orientation:landscape){.container.hasPhoto76 #pinnedPreview{display:flex!important;flex-direction:column;gap:2px}.container.editing76 #pinnedPreview #sharedPhotoStage,.container.editing76 #pinnedPreview #dViewStage{height:clamp(50px,19dvh,100px)}.container.hasPhoto76 #pinnedPreview .mode46{margin:1px 0}.photoThumb76,.thumbAdd76{height:38px;width:38px;min-height:38px;flex-basis:38px}.canvasTool76{min-height:40px}.canvasTool76 svg{height:18px;width:18px}}
 `;document.head.append(css);
 head.dataset.tool76=scroll.dataset.tool76='idle';context.hidden=true;sync76();window.addEventListener('resize',resize76);canvasOpen82=open;canvasRefresh82=sync76;if(typeof ResizeObserver!=='undefined'){let dims='';new ResizeObserver(()=>{const v=head.clientWidth+'x'+head.clientHeight;if(v!==dims){dims=v;requestAnimationFrame(resize76);}}).observe(head);}
}
initCanvasEditor76();
const copyFrameEffects=initCanvasUX82();
initLocalFonts86();
