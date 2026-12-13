function initResponsive91(){
 const root=$('.container'),head=$('#pinnedPreview'),panel=$('#workflowScroll'),dock=$('.canvasDock76'),strip=$('.photoStrip76'),nav=$('.workflowShortcuts'),bar=head?.querySelector('.workflowBar');
 if(!root||!head||!panel||!dock||!strip||!nav||!bar)return;
 const style=document.createElement('style');
 style.textContent=`
 html,body{width:100%;max-width:100%;overflow:hidden}
 .container[data-layout91]{width:100%;max-width:none!important;height:var(--viewH91,100dvh)!important;min-height:0;min-width:0;padding:max(2px,env(safe-area-inset-top,0px)) 8px max(2px,env(safe-area-inset-bottom,0px))!important;margin:0 auto;gap:4px;overflow:hidden}
 .container[data-layout91] #pinnedPreview{min-width:0;min-height:0;max-width:100%;box-sizing:border-box;display:flex!important;flex-direction:column;align-items:stretch;gap:3px;overflow:hidden;padding:4px;background:#14161b}
 .container[data-layout91] #pinnedPreview>*{min-width:0;max-width:100%;grid-area:auto!important;flex-shrink:0}
 .container[data-layout91] #pinnedPreview [hidden],.container[data-layout91] [hidden].canvasDock76,.container[data-layout91] [hidden].photoStrip76{display:none!important}
 .container[data-layout91] #pinnedPreview .workflowBar{flex-wrap:wrap;gap:4px;min-height:0;align-items:center}
 .container[data-layout91] #pinnedPreview .releaseBrand{flex:1 1 85px;min-width:0;overflow-wrap:anywhere;font-size:12px}
 .container[data-layout91] #pinnedPreview #workflowCount{margin-left:0;flex:0 0 auto;font-size:11px}
 .container[data-layout91] #pinnedPreview .canvasActions76{margin-left:auto}

 .container[data-layout91] #pinnedPreview :is(#sharedPhotoStage,#dViewStage,#paperPinned46){flex:1 1 0;min-height:0!important;height:auto!important;max-height:none!important;width:100%;min-width:0;overflow:hidden}
 .container[data-layout91] #pinnedPreview :is(#sharedPhotoStage,#dViewStage),.container[data-layout91] #paperPinned46 #viewStage{overflow:auto!important;overscroll-behavior:contain;padding:5px;scrollbar-width:thin}
 .container[data-layout91].hasPhoto76 #pinnedPreview[data-view=paper] #paperPinned46{display:flex!important;flex-direction:column;gap:3px}
 .container[data-layout91] #paperPinned46 .pageNavigator,.container[data-layout91] #paperPinned46 #paperViewTools46{flex:none;margin:0}
 .container[data-layout91] #paperPinned46 #viewStage{flex:1 1 0;min-height:0!important;height:auto!important;max-height:none!important}
 .container[data-layout91] #pinnedPreview .previewTools{flex:none;overflow-x:auto;overflow-y:hidden;white-space:nowrap;margin:0;min-width:0;scrollbar-width:thin}
 .container[data-layout91] #pinnedPreview .previewTools button{flex:0 0 auto;min-height:36px}
 .container[data-layout91] #workflowScroll{min-width:0;min-height:0;max-width:100%;overflow-x:hidden;overflow-y:auto;padding:4px 4px 12px;container-type:inline-size;scroll-padding:56px 0 16px}
 .container[data-layout91] #workflowScroll .grid{max-width:none!important;width:100%;min-width:0}
 .container[data-layout91] #workflowScroll .controls{max-width:100%;min-width:0}
 .container[data-layout91] #workflowScroll :is(input,select,textarea,canvas,details,section){max-width:100%;min-width:0}
 .container[data-layout91] #workflowScroll :is(.filmNote,.detail,.muted,.stampStatus83,.context76 strong){overflow-wrap:anywhere}
 .container[data-layout91] #workflowScroll :is(.choice46>summary,.miniBtns,.drow,.line2,.line3){min-width:0}
 .container[data-layout91] #workflowScroll :is(.miniBtns,.drow){flex-wrap:wrap}
 .container[data-layout91] #workflowScroll .drow>*{flex:1 1 90px;min-width:0}
 .container[data-layout91] #workflowScroll :is(.textInput,.select,input[type=text],input[type=search],textarea){font-size:16px}
 .container[data-layout91] #workflowScroll .context76{z-index:6;top:0;min-width:0;margin:0 0 4px}
 .container[data-layout91] .context76 strong{min-width:0;flex:1 1 auto}
 .container[data-layout91] .context76 .scope76{flex:0 1 auto;min-width:0;overflow-wrap:anywhere}
 .container[data-layout91] .photoStrip76{flex:none;min-height:0;max-height:68px;overflow-x:auto;overflow-y:hidden}
 .container[data-layout91] .photoThumb76,.container[data-layout91] .thumbAdd76{min-height:44px;min-width:44px;width:48px;height:48px;flex:0 0 48px}
 .container[data-layout91] .canvasDock76{min-width:0;min-height:0;max-width:100%;gap:2px;padding:3px;scrollbar-width:thin}
 .container[data-layout91] .canvasTool76{min-width:49px;flex:1 0 49px;min-height:48px;padding:4px 3px;gap:2px}
 .container[data-layout91] .canvasTool76[data-tool76=more]{position:sticky;right:0;z-index:2;background:#202228;border-left-color:#51463d}
 .container[data-layout91] .canvasTool76[data-tool76=more][aria-pressed=true]{background:#493a30}
 .container[data-layout91] .workflowShortcuts{min-width:0;overflow-x:auto;flex:none}
 .container[data-layout91] .workflowShortcuts button{min-width:48px;flex:1 0 auto}
 .container[data-layout91]:not(.hasPhoto76){display:flex!important;flex-direction:column}
 .container[data-layout91]:not(.hasPhoto76) #pinnedPreview{flex:none}
 .container[data-layout91]:not(.hasPhoto76) #workflowScroll{flex:1}
 .container[data-layout91]:not(.hasPhoto76) .guideStart75{max-width:520px;margin:12px auto!important}
 .container[data-layout91=stack].hasPhoto76{display:flex!important;flex-direction:column}
 .container[data-layout91=stack].hasPhoto76.idle76 #pinnedPreview{flex:1 1 0}
 .container[data-layout91=stack].hasPhoto76.editing76 #pinnedPreview{flex:0 1 49%;min-height:min(166px,45%);max-height:49%}
 .container[data-layout91=stack].hasPhoto76.editing76 #workflowScroll{flex:1 1 0}
 .container[data-layout91=stack] .canvasDock76{flex:none}
 .container[data-layout91=split].hasPhoto76{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(260px,42%);grid-template-rows:minmax(0,1fr) auto}
 .container[data-layout91=split].hasPhoto76 #pinnedPreview{grid-column:1;grid-row:1}
 .container[data-layout91=split].hasPhoto76 #workflowScroll{grid-column:2;grid-row:1}
 .container[data-layout91=split].hasPhoto76 .canvasDock76{grid-column:1/-1;grid-row:2}
 .container[data-layout91=split].hasPhoto76.idle76 #pinnedPreview{grid-column:1/-1}
 .container[data-layout91=rail].hasPhoto76{display:grid!important;grid-template-columns:68px minmax(0,1fr) clamp(300px,33vw,440px);grid-template-rows:minmax(0,1fr)}
 .container[data-layout91=rail].hasPhoto76 .canvasDock76{grid-column:1;grid-row:1}
 .container[data-layout91=rail].hasPhoto76 #pinnedPreview{grid-column:2;grid-row:1}
 .container[data-layout91=rail].hasPhoto76 #workflowScroll{grid-column:3;grid-row:1}
 .container[data-layout91=rail].hasPhoto76.idle76 #pinnedPreview{grid-column:2/-1}
 .container[data-layout91=desktop].hasPhoto76{display:grid!important;grid-template-columns:74px 118px minmax(0,1fr) clamp(340px,29vw,480px);grid-template-rows:minmax(0,1fr)}
 .container[data-layout91=desktop].hasPhoto76 .canvasDock76{grid-column:1;grid-row:1}
 .container[data-layout91=desktop].hasPhoto76 .photoStrip76.vertical91{grid-column:2;grid-row:1}
 .container[data-layout91=desktop].hasPhoto76 #pinnedPreview{grid-column:3;grid-row:1}
 .container[data-layout91=desktop].hasPhoto76 #workflowScroll{grid-column:4;grid-row:1}
 .container[data-layout91=desktop].hasPhoto76.idle76 #pinnedPreview{grid-column:3/-1}
 .container[data-layout91=desktop] .photoStrip76.vertical91{flex-direction:column;align-items:center;justify-content:flex-start;overflow-x:hidden;overflow-y:auto;max-height:none;gap:8px;padding:8px 4px;border-right:1px solid #45434a;background:#191a1f}
 .container[data-layout91=desktop] .photoStrip76.vertical91 :is(.photoThumb76,.thumbAdd76){width:90px;height:90px;flex:0 0 90px}
 .container:is([data-layout91=rail],[data-layout91=desktop]).hasPhoto76 .canvasDock76{flex-direction:column;overflow-x:hidden;overflow-y:auto;align-items:stretch;border-top:0;border-right:1px solid #45434a}
 .container:is([data-layout91=rail],[data-layout91=desktop]).hasPhoto76 .canvasTool76{flex:0 0 auto;min-width:0;min-height:54px;white-space:normal}
 .container:is([data-layout91=rail],[data-layout91=desktop]) .canvasTool76[data-tool76=more]{position:sticky;bottom:0;right:auto}
 .container[data-layout91].hasPhoto76:has(#workflowScroll[data-tool76=all]):not([data-layout91=stack]) .workflowShortcuts{grid-column:1/-1;grid-row:3}
 .container[data-layout91].hasPhoto76:has(#workflowScroll[data-tool76=all]):is([data-layout91=rail],[data-layout91=desktop]){grid-template-rows:minmax(0,1fr) 0px auto}
 .container[data-compact91=true] #pinnedPreview .releaseBrand{display:none}

 .container[data-compact91=true] #pinnedPreview .previewTools button{min-height:32px;padding:3px 6px}
 .container[data-compact91=true] #pinnedPreview .photoStrip76:not(.vertical91) :is(.photoThumb76,.thumbAdd76){height:44px;flex-basis:44px}
 .container[data-keyboard91=true].hasPhoto76.editing76 #pinnedPreview :is(.mode46,.previewTools,.photoStrip76,.multiPanel82,#message,#paperViewTools46){display:none!important}
 .container[data-keyboard91=true].hasPhoto76.editing76 .canvasDock76{display:none!important}
 .container[data-keyboard91=true][data-layout91=stack].editing76 #pinnedPreview{flex:0 1 31%;min-height:54px;max-height:31%}
 .container[data-keyboard91=true][data-layout91=split].editing76{grid-template-rows:minmax(0,1fr)}
 .container[data-keyboard91=true] #workflowScroll .context76{position:relative}
 .container[data-layout91].hasPhoto76.editing76 #pinnedPreview #message{max-height:2.8em;flex-shrink:1}
 .container[data-layout91] #pinnedPreview.empty75 :is(.workflowFrameView,.workflowPaperView,.workflowDigitalView,.previewTools,.photoStrip76){display:none!important}
 .container[data-layout91] .multiPanel82{max-height:28%;overflow-y:auto;flex-shrink:1!important}
 .container[data-layout91=stack] #pinnedPreview .workflowBar .canvasActions76{flex:0 1 auto;min-width:0}
 .container[data-keyboard91=true][data-layout91=stack].editing76 #pinnedPreview{overflow:hidden}
 .container[data-keyboard91=true][data-layout91=stack].editing76 #pinnedPreview .workflowBar{flex-wrap:nowrap;overflow-x:auto}
 .container[data-layout91] #workflowScroll .choice46>summary strong{white-space:normal;flex:0 1 auto}
 @container (max-width:330px){#workflowScroll .line3,#workflowScroll .line2{grid-template-columns:minmax(0,1fr)}#workflowScroll .visualBank82{grid-template-columns:repeat(2,minmax(0,1fr))}#workflowScroll .frameBank82{grid-template-columns:repeat(2,minmax(0,1fr))}#workflowScroll .guideTasks75{grid-template-columns:1fr}#workflowScroll .stampResults83{grid-template-columns:repeat(2,minmax(0,1fr))}#workflowScroll .context76{flex-wrap:wrap}}
 @container (min-width:400px){#workflowScroll .visualBank82{grid-template-columns:repeat(3,minmax(0,1fr))}#workflowScroll .frameBank82{grid-template-columns:repeat(4,minmax(0,1fr))}}
 @media(pointer:coarse){.container[data-layout91] :is(.canvasTool76,.canvasActions76 button,.context76 button,.photoThumb76,.thumbAdd76){min-height:44px}}
 @media(prefers-reduced-motion:reduce){.container[data-layout91] *{scroll-behavior:auto!important;transition:none!important}}
 `;
 document.head.append(style);
 const media=window.matchMedia?.('(pointer: coarse)');const vv=window.visualViewport;
 let last='',lastMode='',raf=0,fitRaf=0,focusTimer=0,maxViewH=0,focusStartH=0;
 const label=document.createElement('p');label.className='filmNote';label.id='responsiveStatus91';label.setAttribute('role','status');$('#releaseSources85')?.prepend(label);
 function textFocus(){const e=document.activeElement;return e instanceof HTMLElement&&(e.isContentEditable||e.matches('textarea,input:not([type=button]):not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]):not([type=submit]):not([type=reset]):not([type=hidden])'));}
 function fit(){fitRaf=0;if(!root.classList.contains('hasPhoto76'))return;const v=head.dataset.view,stage=v==='paper'?$('#viewStage'):$('#sharedPhotoStage');if(!stage||stage.clientWidth<2||stage.clientHeight<2)return;if(v==='paper')previewSizing();else sharedViewSizing();}
 function queueFit(){if(!fitRaf)fitRaf=requestAnimationFrame(fit);}
 function ensureFocus(){if(!textFocus())return;const el=document.activeElement;if(!panel.contains(el))return;const p=panel.getBoundingClientRect(),b=el.getBoundingClientRect(),top=p.top+10,bottom=p.bottom-12;if(b.bottom>bottom)panel.scrollTop+=b.bottom-bottom;else if(b.top<top)panel.scrollTop+=b.top-top;}
 function sync(){
  raf=0;const width=Math.max(1,Math.floor(root.clientWidth||document.documentElement.clientWidth||window.innerWidth)),normalScale=!vv||Math.abs(vv.scale-1)<.03;
  const height=Math.max(1,Math.floor(normalScale&&vv?Math.min(window.innerHeight,vv.height):window.innerHeight));
  const focused=textFocus();if(!focused)maxViewH=height;
  const keyboard=!!(focused&&normalScale&&(Math.max(window.innerHeight,maxViewH,focusStartH)-height>110));
  const layout=chooseLayout91(width,height,keyboard),has=root.classList.contains('hasPhoto76');
  const signature=[width,height,layout,keyboard,has].join('|');
  if(signature!==last){last=signature;root.dataset.layout91=layout;root.dataset.keyboard91=String(keyboard);root.dataset.compact91=String(height<530||width<360);root.style.setProperty('--viewH91',height+'px');
   const vertical=has&&layout==='desktop';if(vertical!==strip.classList.contains('vertical91')){strip.classList.toggle('vertical91',vertical);if(vertical)root.insertBefore(strip,head);else head.insertBefore(strip,head.querySelector('.multiPanel82')||null);const selected=[...strip.querySelectorAll('.photoThumb76')].find(b=>b._record76===selectedPreviewRecord)||strip.querySelector('[aria-pressed=true]');if(selected)revealThumbnail(strip,selected);}
   const names={stack:'单栏',split:'左右双栏',rail:'三栏工作区',desktop:'桌面工作区'};label.textContent='自适应布局：'+names[layout]+' · '+width+' × '+height+' CSS px'+(keyboard?' · 键盘避让':'')+(media?.matches?' · 触控':'');
   if(keyboard){clearTimeout(focusTimer);focusTimer=setTimeout(ensureFocus,120);}
  }
  const tool=panel.dataset.tool76||'idle';if(tool+'|'+layout!==lastMode){lastMode=tool+'|'+layout;const selected=dock.querySelector('[aria-pressed=true]');if(selected){const a=selected.getBoundingClientRect(),b=dock.getBoundingClientRect();if(layout==='rail'||layout==='desktop'){if(a.bottom>b.bottom-55||a.top<b.top)dock.scrollTop+=a.top-b.top-10;}else if(a.right>b.right-52||a.left<b.left)dock.scrollLeft+=a.left-b.left-10;}}
  queueFit();
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(sync);}
 window.addEventListener('resize',schedule,{passive:true});window.addEventListener('orientationchange',schedule,{passive:true});vv?.addEventListener('resize',schedule,{passive:true});vv?.addEventListener('scroll',schedule,{passive:true});media?.addEventListener?.('change',schedule);
 document.addEventListener('focusin',()=>{if(textFocus()){focusStartH=Math.max(maxViewH,window.innerHeight);schedule();clearTimeout(focusTimer);focusTimer=setTimeout(ensureFocus,180);}},true);
 document.addEventListener('focusout',()=>{clearTimeout(focusTimer);schedule();},true);
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});new MutationObserver(schedule).observe(head,{attributes:true,attributeFilter:['data-view','data-tool76']});new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:['data-tool76']});
 if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(queueFit);for(const n of [head,$('#sharedPhotoStage'),$('#viewStage')])if(n)ro.observe(n);}
 // Keyboard shortcut is restricted to the editor; do not override native undo in text fields.
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||archiveBusy()||!root.classList.contains('hasPhoto76')||textFocus()||e.altKey||!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase()))return;const redo=e.shiftKey||e.key.toLowerCase()==='y',buttons=bar.querySelectorAll('.canvasActions76 button');const button=buttons[redo?1:0];if(button&&!button.disabled){e.preventDefault();button.click();}});
 sync();
}
initResponsive91();
// Print-only navigation.
function initPrintFirst92(){

 const root=$('.container'),head=$('#pinnedPreview'),scroll=$('#workflowScroll'),nav=$('.workflowShortcuts');
 if(!root||!head||!scroll||!nav)return;
 root.dataset.printOnly92='true';
 const dock=$('.canvasDock76'),multi=$('.multiPanel82'),toggleMulti=$('#multiToggle82');
 if(dock&&multi&&toggleMulti){const b=document.createElement('button');b.type='button';b.className='canvasTool76';b.dataset.tool76='multi';b.setAttribute('aria-label','批量复制照片效果');b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="13" height="13" rx="2"/><path d="M8 19h11a2 2 0 0 0 2-2V8M6 9l3 3 5-5"/></svg><span>批量</span>';b.onclick=()=>{if(!archiveBusy())toggleMulti.click();};dock.insertBefore(b,dock.querySelector('[data-tool76=more]'));const sync=()=>{b.hidden=records.filter(r=>r.img).length<2;b.disabled=archiveBusy();b.setAttribute('aria-pressed',String(!multi.hidden));};new MutationObserver(sync).observe(multi,{attributes:true,attributeFilter:['hidden']});const original=syncUnified;syncUnified=function(){original();sync();};sync();}

 const style=document.createElement('style');
 style.textContent=`

 .container[data-print-only92]:not(.hasPhoto76) #pinnedPreview #workflowViewToggle{display:none!important}
 .container[data-print-only92]:not(.hasPhoto76) #workflowScroll.empty75{display:flex;flex-direction:column;justify-content:center;min-height:0;padding:12px!important}
 .container[data-print-only92]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75{width:100%;max-width:480px;margin:auto!important;padding:clamp(16px,4vw,28px);box-sizing:border-box}
 .container[data-print-only92] .guideStart75 .guideSteps75{line-height:1.7}
 .container[data-print-only92][data-layout91=stack].hasPhoto76.editing76:not([data-keyboard91=true]) #pinnedPreview{flex:0 1 52%;max-height:52%;min-height:min(150px,42%)}
 .container[data-print-only92][data-layout91=stack][data-compact91=true].hasPhoto76.editing76:not([data-keyboard91=true]) #pinnedPreview{flex:0 1 42%;max-height:42%;min-height:0}
 .container[data-print-only92][data-layout91=rail].hasPhoto76{grid-template-columns:68px minmax(0,1fr) clamp(280px,30vw,410px)}
 .container[data-print-only92][data-layout91=desktop].hasPhoto76{grid-template-columns:74px 108px minmax(0,1fr) clamp(320px,27vw,440px)}
 @media(min-width:760px) and (min-height:500px){
 .container[data-print-only92]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(240px,1fr);gap:12px 36px;align-items:center;max-width:900px;padding:clamp(28px,5vw,64px)}
 .container[data-print-only92]:not(.hasPhoto76) .guideStart75 h2{grid-column:1;grid-row:1;font-size:clamp(26px,3vw,42px);margin:0}
 .container[data-print-only92]:not(.hasPhoto76) .guideStart75 p:not(.guideSteps75){grid-column:1;grid-row:2;font-size:16px;line-height:1.8;margin:0}
 .container[data-print-only92]:not(.hasPhoto76) .guideStart75 .guideSteps75{grid-column:1;grid-row:3;text-align:left;margin:0}
 .container[data-print-only92]:not(.hasPhoto76) .guideStart75 button{grid-column:2;margin:0;min-height:48px}
 .container[data-print-only92]:not(.hasPhoto76) .guideStart75 button.primary{grid-row:1}
 }
 @media(max-height:499px){.container[data-print-only92]:not(.hasPhoto76) #workflowScroll.empty75{justify-content:flex-start}.container[data-print-only92]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75{margin:0 auto!important}}
 `;
 document.head.append(style);
}
initPrintFirst92();
function initFlow105(){
 const fold=$('#batchFold75'),stamp=$('#stampBatch63'),font=$('#batchFontStyle'),frame=$('#frameStyleBox'),caption=$('#captionSettings'),rotate=$('#batchRotate90')?.closest('div.box');
 if(fold&&stamp&&font&&frame&&caption&&rotate){
  const copy=document.createElement('button');copy.type='button';copy.className='primary';copy.textContent='复制当前照片的效果';copy.onclick=()=>$('#multiToggle82')?.click();fold.prepend(copy);
  const panel=document.createElement('div');panel.className='box';panel.id='batchFont105';panel.innerHTML='<div class="itemHead"><strong>统一字体</strong></div><p class="filmNote">选择印戳后统一调整字体，不改变边框、内容或日期。仅应用至已导入照片。</p>';
  panel.append(font.closest('div'));const actions=document.createElement('div');actions.className='miniBtns';const apply=document.createElement('button'),reset=document.createElement('button');apply.type=reset.type='button';apply.className='primary';reset.className='minor';apply.textContent='应用字体到全部照片';reset.textContent='恢复跟随版式';actions.append(apply,reset);panel.append(actions);
  function setFont(key){if(archiveBusy())return;const loaded=records.filter(r=>r.img);if(!loaded.length)return msg('请先导入照片。');for(const r of loaded)r.fontStyle=key;buildSlots();draw();stamp.dispatchEvent(new Event('stampfontrefresh71'));msg('已更新 '+loaded.length+' 张照片的统一字体，其他设置保持不变。');}
  apply.onclick=()=>setFont(FONT_STYLES[font.value]?font.value:'auto');reset.onclick=()=>{font.value='auto';setFont('auto');};fold.append(frame,rotate,stamp,caption,panel);
 }
 const style=document.createElement('style');style.textContent='.container[data-print-only92][data-layout91=stack] .canvasDock76{scroll-snap-type:x proximity}.container[data-print-only92][data-layout91=stack] .canvasTool76{scroll-snap-align:start}.container[data-print-only92] #batchFont105 .miniBtns{flex-wrap:wrap}';document.head.append(style);
}
initFlow105();
function initMobilePreview108(){
 const root=$('.container'),head=$('#pinnedPreview'),panel=$('#workflowScroll'),stage=$('#sharedPhotoStage'),sheet=$('#sharedPhotoSheet'),tools=stage?.nextElementSibling;
 if(!root||!head||!panel||!stage||!sheet||!tools)return;
 // One control follows the active preview. Neither view changes the print crop.
 const expand=document.createElement('button');
 expand.type='button';
 expand.className='minor';
 expand.id='previewExpand108';
 $('#sharedRotateView').textContent='旋转';
 $('#sharedRotateView').setAttribute('aria-label','旋转预览 90 度');
 $('#sharedViewReset').textContent='适应';
 $('#sharedViewReset').setAttribute('aria-label','恢复自动预览方向和缩放');
 $('#sharedZoomPlus').setAttribute('aria-label','放大预览');
 $('#sharedZoomMinus').setAttribute('aria-label','缩小预览');
 const pages=$('#paperPinned46 .pageNavigator');
 let expanded=false,lastContext='',raf=0,returnScroll=0;
 function sync(){
  raf=0;
  const tool=panel.dataset.tool76||'idle',view=head.dataset.view;
  const keyboard=root.dataset.keyboard91==='true';
  const w=root.clientWidth||window.innerWidth;
  const vv=window.visualViewport;
  const h=vv&&Math.abs(vv.scale-1)<.03?Math.min(window.innerHeight,vv.height):window.innerHeight;
  const eligible=root.dataset.layout91==='stack'&&root.classList.contains('hasPhoto76')&&
   !['copy','batch','more','all'].includes(tool)&&!keyboard;
  const context=tool+'/'+view;
  if(lastContext!==context||!eligible)expanded=false;
  const wasExpanded=root.dataset.previewLarge108==='true';
  if(!wasExpanded&&expanded)returnScroll=panel.scrollTop;
  root.dataset.previewLarge108=String(expanded);
  root.style.setProperty('--previewShare108',previewAllocation108(w,h,tool,keyboard)+'%');
  if(wasExpanded&&!expanded&&lastContext===context)panel.scrollTop=returnScroll;
  lastContext=context;
  const host=view==='paper'?pages:tools;
  if(expand.parentNode!==host)host.append(expand);
  expand.hidden=!eligible;
  expand.textContent=expanded?'收起':'大图';
  expand.setAttribute('aria-label',expanded?'收起大图，返回编辑':'展开当前预览');
  expand.setAttribute('aria-pressed',String(expanded));
  if(view==='frame')sharedViewSizing();
  else if(view==='paper')previewSizing();
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(sync);}
 expand.onclick=()=>{if(archiveBusy())return;expanded=!expanded;sync();};
 document.addEventListener('keydown',event=>{
  if(expanded&&event.key==='Escape'&&!event.defaultPrevented){expanded=false;sync();expand.focus();}
 });
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-layout91','data-keyboard91','class']});new MutationObserver(schedule).observe(head,{attributes:true,attributeFilter:['data-view','data-tool76']});new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:['data-tool76']});window.addEventListener('resize',schedule,{passive:true});window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 const style=document.createElement('style');style.textContent=`
 .container[data-layout91].hasPhoto76 #pinnedPreview[data-view=frame] #sharedPhotoStage{display:flex!important;align-items:stretch;justify-content:flex-start;box-sizing:border-box;scrollbar-width:thin;overscroll-behavior:contain;touch-action:pan-x pan-y}
 #pinnedPreview:not([data-view=frame]) #sharedPhotoStage,#pinnedPreview.empty75 #sharedPhotoStage{display:none!important}
 #sharedPhotoSheet{flex:0 0 auto;margin:auto;max-width:none;max-height:none;box-shadow:0 3px 16px #0008}
 #previewExpand108[hidden]{display:none!important}
 .container[data-print-only92][data-layout91=stack].hasPhoto76.editing76:not([data-keyboard91=true]) #pinnedPreview{flex:0 0 var(--previewShare108,64%)!important;max-height:var(--previewShare108,64%)!important;min-height:0!important}
 .container[data-print-only92][data-layout91=stack].hasPhoto76.editing76[data-keyboard91=true] #pinnedPreview{flex:0 0 var(--previewShare108,36%)!important;max-height:var(--previewShare108,36%)!important;min-height:0!important}
 .container[data-print-only92][data-layout91=stack].hasPhoto76.editing76 #workflowScroll{flex:1 1 0;min-height:0}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview{padding:2px;gap:3px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #sharedPhotoStage{padding:3px!important;background:#101216;border-radius:5px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview>.previewTools.workflowFrameView{display:flex;gap:3px;flex-wrap:nowrap;margin:0;overflow-x:auto;align-items:center;min-height:44px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview>.previewTools.workflowFrameView button{min-height:44px;padding:3px 7px;white-space:nowrap;font-size:12px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #sharedViewStatus{flex:0 0 auto;font-size:11px;min-width:0}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview .workflowBar{flex-wrap:nowrap;overflow-x:auto;min-height:40px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview .releaseBrand{display:none}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview .photoStrip76{padding:2px;gap:4px;max-height:50px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview .photoThumb76,.container[data-print-only92][data-layout91=stack].hasPhoto76 #pinnedPreview .thumbAdd76{height:44px;width:44px;flex-basis:44px}
 .container[data-print-only92][data-layout91=stack].hasPhoto76.editing76[data-keyboard91=true] #pinnedPreview>.workflowBar,.container[data-print-only92][data-layout91=stack].hasPhoto76.editing76[data-keyboard91=true] #pinnedPreview>.previewTools.workflowFrameView{display:none!important}
 .container[data-print-only92][data-layout91=split].hasPhoto76 #sharedPhotoStage{padding:3px!important}

 /* The track scrolls independently of Add and Remove, including on desktop. */
 .container[data-layout91].hasPhoto76 .photoStrip76{overflow:hidden}
 .photoStrip76 .thumbTrack{
  display:flex;gap:4px;flex:1 1 0;min-width:0;min-height:0;align-items:center;
  overflow-x:auto;overflow-y:hidden;overscroll-behavior:contain;scrollbar-width:none
 }
 .thumbTrack::-webkit-scrollbar{display:none}
 .photoStrip76.vertical91 .thumbTrack{flex-direction:column;overflow-x:hidden;overflow-y:auto;width:100%;gap:8px}
 .container[data-layout91] .thumbTrack .photoThumb76[aria-pressed=true]{outline:2px solid #e5c4a3;outline-offset:-2px}
 .container[data-layout91] .photoStrip76 .thumbAdd76{font-size:23px;color:#ebceae;background:#292720}
 .container[data-layout91] button:focus-visible{outline:2px solid #f3ce9f;outline-offset:-3px}

 /* Eight 44px targets fit at 375px. Smaller widths keep horizontal scrolling. */
 .container[data-layout91=stack].hasPhoto76 .canvasDock76{gap:0;padding:2px 0;scroll-padding-right:44px}
 .container[data-layout91=stack].hasPhoto76 .canvasTool76{flex:1 0 44px;min-width:44px;min-height:52px;padding:4px 0;font-size:12px}
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview .workflowBar{gap:3px}
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview #workflowViewToggle,
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview .canvasActions76 button,
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview .previewTools.workflowFrameView button,
 .container[data-layout91=stack].hasPhoto76 #paperPinned46 .pageNavigator button{
  min-width:44px;min-height:44px;white-space:nowrap;padding:4px 6px;font-size:12px
 }
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview .previewTools.workflowFrameView{justify-content:safe space-evenly}
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview #previewExpand108{
  font-weight:600;min-width:48px;border:1px solid #80684f;background:#393027;color:#ffe1bd
 }
 .container[data-layout91=stack] #paperPinned46 .pageNavigator{gap:3px;flex-wrap:wrap}
 .container[data-layout91=stack] #paperPinned46 .pageCount{font-size:12px}
 .container[data-layout91=stack] #paperPinned46 #paperViewTools46[open]{max-height:50%;overflow:auto}
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview[data-view=paper] .photoStrip76{display:none!important}
 .container[data-layout91=stack].hasPhoto76 #pinnedPreview #message{margin:0;font-size:12px;line-height:1.35;max-height:2.7em}

 /* Leave the selected tool mounted and restore the scroll position on exit. */
 .container[data-layout91=stack][data-print-only92][data-preview-large108=true].hasPhoto76:not([data-keyboard91=true]) #pinnedPreview{
  flex:1 1 0!important;max-height:none!important;min-height:0!important
 }
 .container[data-layout91=stack][data-preview-large108=true] #workflowScroll,
 .container[data-layout91=stack][data-preview-large108=true] .canvasDock76,
 .container[data-layout91=stack][data-preview-large108=true] #pinnedPreview .photoStrip76{display:none!important}
 .container[data-layout91=stack][data-preview-large108=true] #pinnedPreview #sharedPhotoStage{background:#090a0d}

 /* A single import entry on the start screen. Backup and draft actions remain reachable. */
 .container[data-layout91]:not(.hasPhoto76) #pinnedPreview .workflowSelect{display:none!important}
 .container[data-layout91]:not(.hasPhoto76) #pinnedPreview .releaseBrand{font-size:15px}
 .container[data-layout91]:not(.hasPhoto76) #pinnedPreview #workflowCount{display:none}
 .container[data-layout91]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75{
  border-color:#403e3a;background:linear-gradient(150deg,#252423,#191b20 68%);border-radius:18px
 }
 .container[data-layout91]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75 .primary{
  font-size:16px;min-height:52px;background:#e6c5a1;color:#241d16;border-color:#e6c5a1
 }
 @media(max-width:759px){
  .container[data-layout91]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75{text-align:center}
  .container[data-layout91]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75 h2{font-size:24px;letter-spacing:.02em}
  .container[data-layout91]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75 p{font-size:14px}
  .container[data-layout91]:not(.hasPhoto76) #workflowScroll.empty75 .guideStart75 .guideSteps75{font-size:12px;margin:6px 0 16px}
 }
 @media(max-width:759px) and (min-height:610px){
  .guideStart75 h2::before{
   content:"";display:block;margin:5px auto 24px;width:68px;height:82px;transform:rotate(6deg);
   border:6px solid #f6eddd;border-bottom-width:19px;box-shadow:-12px 6px 0 -1px #a8afa2,0 6px 20px #0007;
   background:radial-gradient(circle at 68% 28%,#ffdbad 0 9%,transparent 10%),
     linear-gradient(145deg,transparent 56%,#425b52 57%),
     linear-gradient(35deg,#657a6c 39%,transparent 40%),linear-gradient(#8babae,#efc599)
  }
 }
 @media(max-width:359px){
  .container[data-layout91=stack].hasPhoto76 #pinnedPreview .workflowBar .canvasActions76{gap:2px}
  .container[data-layout91=stack].hasPhoto76 #pinnedPreview #workflowCount{white-space:normal;min-width:0;flex:0 1 auto}
  .container[data-layout91=stack].hasPhoto76 #pinnedPreview #sharedViewStatus{font-size:10px}
 }
 `;
 document.head.append(style);sync();
}
initMobilePreview108();
