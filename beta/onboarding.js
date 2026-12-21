// Compiled into Beta only: 7-step interactive first-launch onboarding using authentic app UI text and elements.
function initBetaOnboarding(){
 // This release has a new first-view marker. The old pilot does not suppress it.
 const KEY='ifs-beta:ifs_onboarding_seen_v2';
 const readSeen=()=>{try{const k=KEY;return localStorage.getItem(k)==='1';}catch{return false;}};
 const writeSeen=()=>{try{const k=KEY,v='1';localStorage.setItem(k,v);}catch{}};
 const steps=[
  {
   badge:'STEP 1 / 7 · 导入照片',
   title:'选入照片，原图仅留本机',
   desc:'点「添加照片」可批量导入，所有处理均在本机离线完成，不会上传原图。',
   scene:`<div class="obPanel" aria-hidden="true"><div class="obRow"><span>纸张规格</span><span class="obFakeSelect">A4 · 210 × 297 mm</span></div><div class="obRealPrimary">添加照片</div></div><div class="obStrip" aria-hidden="true"><div class="obThumb t1"><i></i><span class="obIdx">1</span><span class="obSizeTag">Mini</span></div><div class="obThumb t2"><i></i><span class="obIdx">2</span><span class="obSizeTag">Wide</span></div><div class="obThumb t3"><i></i><span class="obIdx">3</span><span class="obSizeTag">Square</span></div></div><div class="obHintLine" aria-hidden="true">本地离线处理 · 无需注册</div>`
  },
  {
   badge:'STEP 2 / 7 · 调整顺序',
   title:'照片栏拖动或长按排序',
   desc:'拖动排序 · 触屏长按后拖动 · Alt + 方向键移动。排序不会修改每张照片的裁切位置或滤镜。',
   scene:`<div class="obPanel" aria-hidden="true" style="display:flex;flex-direction:column;gap:9px"><div class="obRow"><strong>照片栏</strong><span class="obMiniPill">拖动排序</span></div><div class="obStripSort"><div class="obThumbSort s1"><i></i><span class="obIdx">1</span><span class="obSizeTag">Mini</span></div><div class="obThumbSort s2"><i></i><span class="obIdx">2</span><span class="obSizeTag">Wide</span></div><div class="obThumbSort s3"><i></i><span class="obIdx">3</span><span class="obSizeTag">Square</span></div></div><div class="obHintLine">拖动互换后自动重算用纸</div></div>`
  },
  {
   badge:'STEP 3 / 7 · 成品尺寸',
   title:'逐张设置成品尺寸',
   desc:'每张照片可单独选尺寸。要统一规格，点底部「批量」，勾选「成品尺寸」。',
   scene:`<div class="obPanel" aria-hidden="true"><div class="obRow"><strong>成品尺寸 · mm</strong></div><div class="obFilmBtns"><div class="obFilmChipBtn sm"><span class="obRatio"><i></i></span><b>Mini</b><small>54×86</small></div><div class="obFilmChipBtn sq"><span class="obRatio"><i></i></span><b>Square</b><small>72×86</small></div><div class="obFilmChipBtn wd"><span class="obRatio"><i></i></span><b>Wide</b><small>108×85</small></div></div></div>`
  },
  {
   badge:'STEP 4 / 7 · 相框与边框',
   title:'边框颜色（当前照片）',
   desc:'单张可选五种边框颜色。要统一多张，点底部「批量」，勾选「相框样式」和「边框颜色」。',
   scene:`<div class="obPanel" aria-hidden="true"><div class="obRow" style="margin-bottom:9px"><strong>边框颜色（当前照片）</strong></div><div class="obFrameDemo"><div class="obDemoCard"><i></i></div><div class="obSwatchList"><div class="obSwatchBtn"><em style="background:#fefdfa"></em><span>纯白</span></div><div class="obSwatchBtn"><em style="background:#202126"></em><span>哑光黑</span></div><div class="obSwatchBtn warm"><em style="background:#e4d3b9"></em><span>复古暖白</span></div></div></div></div>`
  },
  {
   badge:'STEP 5 / 7 · 胶片滤镜',
   title:'选择胶片风格，微调滤镜强度',
   desc:'先选择喜欢的胶片效果，再用滑块微调「滤镜强度」和「胶片颗粒」，也支持「导入 LUT」。',
   scene:`<div class="obPanel" aria-hidden="true"><div class="obColorRow"><div class="obColorPreview"><i></i></div><div class="obColorControls"><div class="obRow"><strong>选择胶片风格</strong><span class="obMiniPill">导入 LUT</span></div><div class="obPresetStrip"><span class="obPresetBtn">原图</span><span class="obPresetBtn gold">暖金负片</span><span class="obPresetBtn">日系清透</span><span class="obPresetBtn">复古褪色</span></div><div class="obSliderBox"><div class="obSliderHead"><span>滤镜强度</span><span>75%</span></div><div class="obSliderTrack"><div class="obSliderFill"></div></div></div></div></div></div>`
  },
  {
   badge:'STEP 6 / 7 · 文字与印戳',
   title:'相框日期与文字放大预览',
   desc:'分别编辑相框标题、日期和纪念文字。部分文字印出来较小时，软件会自动提醒你缩短或换更宽相纸。',
   scene:`<div class="obPanel" aria-hidden="true" style="display:flex;flex-direction:column;gap:8px"><div class="obRow"><strong>当前成品文字与印戳放大预览</strong><span class="obMiniPill">仅改当前</span></div><div class="obBandFrame"><div class="obBandLeft"><span class="obBandTitle">秋日散步</span><span class="obBandSub">城南公园 · 傍晚</span></div><span class="obBandStamp">2026.12.19</span></div><div class="obStatusGood"><span>✓</span><span>字号清晰，适合按实际尺寸印制</span></div></div>`
  },
  {
   badge:'STEP 7 / 7 · 排版与输出',
   title:'确认预览，导出 PDF 或试印',
   desc:'默认开启「裁切线 · 仅四角」。确认无截断风险后点「导出 PDF」，或先用「试印第 1 页 PDF」核对实物比例。',
   scene:`<div class="obPreflight" aria-hidden="true"><strong>可导出打印</strong><span>1 页 A4 · 混排 4 张</span></div><div class="obMarksRow" aria-hidden="true"><span class="obCheckLabel"><span class="obCheckBox">✓</span>裁切线</span><span class="obFakeSelect">仅四角</span></div><div class="obSheetWrap" aria-hidden="true"><div class="obSheet"><span class="obCrop tl"></span><span class="obCrop tr"></span><span class="obCrop bl"></span><span class="obCrop br"></span><div class="obSlot s1"><i></i></div><div class="obSlot s2"><i></i></div><div class="obSlot s3"><i></i></div><div class="obSlot s4"><i></i></div></div><div class="obExportCol"><div class="obRealPdf">导出 PDF</div><div class="obRealProof">试印第 1 页 PDF</div></div></div>`
  }
 ];
 const root=document.createElement('div');
 root.id='ifsOnboarding';
 root.hidden=true;
 root.setAttribute('role','dialog');
 root.setAttribute('aria-modal','true');
 root.setAttribute('aria-labelledby','obTitle');
 root.setAttribute('aria-describedby','obDesc');
 root.innerHTML=`<div class="obCard"><div class="obTop"><span class="obBadge" id="obBadge" aria-live="polite"></span><button type="button" class="obSkip" id="obSkip">跳过</button></div><div class="obViewport" id="obViewport">${steps.map((s,i)=>`<div class="obScene" data-step="${i}">${s.scene}</div>`).join('')}</div><div class="obTextBox"><h2 class="obTitle" id="obTitle"></h2><p class="obDesc" id="obDesc"></p></div><div class="obDots" role="group" aria-label="引导步骤">${steps.map((_,i)=>`<button type="button" class="obDot" data-step="${i}" aria-label="第 ${i+1} 步"></button>`).join('')}</div><div class="obActions"><button type="button" class="obBtn prev" id="obPrev">上一步</button><button type="button" class="obBtn next" id="obNext">下一步</button></div></div>`;
 document.body.append(root);
 const badge=root.querySelector('#obBadge'),title=root.querySelector('#obTitle'),desc=root.querySelector('#obDesc');
 const prev=root.querySelector('#obPrev'),next=root.querySelector('#obNext'),skip=root.querySelector('#obSkip');
 const viewport=root.querySelector('#obViewport');
 const scenes=[...root.querySelectorAll('.obScene')];
 const dots=[...root.querySelectorAll('.obDot')];
 let index=0,isOpen=false,touchX=null,lastFocus=null,unblock=[];
 function render(i){
  index=Math.max(0,Math.min(steps.length-1,i));
  const s=steps[index];
  badge.textContent=s.badge;
  title.textContent=s.title;
  desc.textContent=s.desc;
  scenes.forEach((el,n)=>{
   if(n===index){el.classList.remove('is-active');void el.offsetWidth;el.classList.add('is-active');}
   else el.classList.remove('is-active');
  });
  dots.forEach((el,n)=>el.setAttribute('aria-current',n===index?'step':'false'));
  prev.hidden=index===0;
  next.textContent=index===steps.length-1?'开始使用':'下一步';
 }
 function open(startIndex=0){
  if(isOpen)return;
  lastFocus=document.activeElement;
  unblock=[...document.body.children].filter(el=>el!==root&&!el.hasAttribute('inert')&&!['SCRIPT','STYLE'].includes(el.tagName));
  unblock.forEach(el=>el.setAttribute('inert',''));
  root.hidden=false;
  render(startIndex);
  isOpen=true;
  requestAnimationFrame(()=>{if(isOpen)root.classList.add('is-open');});
  next.focus({preventScroll:true});
 }
 function close(){
  if(!isOpen)return;
  isOpen=false;
  writeSeen();
  root.classList.remove('is-open');
  root.hidden=true;
  touchX=null;
  unblock.forEach(el=>el.removeAttribute('inert'));
  unblock=[];
  if(lastFocus&&typeof lastFocus.focus==='function'){try{lastFocus.focus({preventScroll:true});}catch{}}
 }
 prev.onclick=()=>{render(index-1);if(prev.hidden)next.focus({preventScroll:true});};
 next.onclick=()=>{if(index<steps.length-1)render(index+1);else close();};
 skip.onclick=close;
 dots.forEach(d=>{d.onclick=()=>render(Number(d.dataset.step));});
 root.addEventListener('click',e=>{if(e.target===root)close();});
 document.addEventListener('keydown',e=>{
  if(!isOpen)return;
  if(e.key==='Tab'){
   const buttons=[...root.querySelectorAll('button')].filter(el=>!el.hidden&&!el.disabled);
   const first=buttons[0],last=buttons.at(-1);
   if(!buttons.includes(document.activeElement)||(e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){
    e.preventDefault();(e.shiftKey?last:first).focus({preventScroll:true});
   }
  }else if(e.key==='Escape'){e.preventDefault();close();}
  else if(e.key==='ArrowRight'){e.preventDefault();if(index<steps.length-1)render(index+1);}
  else if(e.key==='ArrowLeft'){e.preventDefault();if(index>0)render(index-1);}
 });
 viewport.addEventListener('pointerdown',e=>{if(e.isPrimary)touchX=e.clientX;});
 viewport.addEventListener('pointerup',e=>{
  if(touchX===null)return;
  const dx=e.clientX-touchX;touchX=null;
  if(Math.abs(dx)>40){if(dx<0&&index<steps.length-1)render(index+1);else if(dx>0&&index>0)render(index-1);}
 });
 viewport.addEventListener('pointercancel',()=>{touchX=null;});
 const makeButton=(id,label,action)=>{
  const button=document.createElement('button');button.id=id;button.type='button';
  button.textContent=label;button.onclick=action;return button;
 };
 const replay=()=>{if(!archiveBusy())open(0);};
 let cameraReady=Promise.resolve();
 const legacyStart=document.querySelector('.guideStart75');
 const legacyImport=legacyStart?.querySelector('.startActions button.primary');
 const feedback=document.querySelector('#betaFeedback');
 if(legacyStart&&legacyImport&&feedback){
  const welcome=document.createElement('section');welcome.id='betaWelcome';welcome.setAttribute('aria-label','拾光印社 Beta');
  const title=document.createElement('h1');title.textContent='把照片做成拍立得';
  const summary=document.createElement('p');summary.textContent='导入照片，排版后打印。原图只留在本机。';
  const primary=makeButton('betaWelcomeImport','导入照片',()=>legacyImport.click());primary.className='primary';
  const secondary=document.createElement('div');secondary.className='betaWelcomeSecondary';
  secondary.append(makeButton('betaReplayOnboarding','重看引导',replay),
                   makeButton('betaWelcomeFeedback','意见反馈',()=>feedback.click()));
  // A saved draft must stay reachable when an update returns to the welcome screen.
  const restore=makeButton('betaWelcomeRestoreDraft','恢复上次草稿',async()=>{
   if(restore.disabled||!draftPaused||!draftExisting||records.some(r=>r.file))return;
   restore.disabled=true;status.textContent='';
   await draftRestore();
   if(draftPaused)status.textContent=$('#draftStatus').textContent;
  });
  const status=document.createElement('p');status.id='betaWelcomeDraftStatus';
  status.setAttribute('role','status');
  welcome.append(title,summary,primary,secondary);
  const syncDraftRecovery=()=>{
   const pending=draftReady&&draftExisting&&draftPaused;
   if(!pending){restore.remove();status.remove();return;}
   if(restore.parentNode!==welcome)welcome.append(restore,status);
   restore.disabled=$('#draftRestore').disabled;
  };
  new MutationObserver(syncDraftRecovery).observe($('#draftRestore'),{attributes:true,attributeFilter:['disabled']});
  betaDraftStartup.then(syncDraftRecovery);
  legacyStart.before(welcome);
  cameraReady=initPaperWelcome(welcome,buildAmbientWall.coverURL).catch(()=>{});
 }
 const editor=document.querySelector('.moreTools76');
 if(editor){
  const control=makeButton('betaReplayOnboardingEditor','重看引导',replay);
  control.className='minor';editor.append(control,feedback);
 }
 // Do not interrupt an active editing session. A saved (not open) draft stays untouched.
 if(!readSeen()){
  let interacted=false;
  const noteInteraction=()=>{interacted=true;};
  document.addEventListener('pointerdown',noteInteraction,{capture:true});
  document.addEventListener('keydown',noteInteraction,{capture:true});
  Promise.all([betaDraftStartup,cameraReady]).then(()=>{
   const empty=document.querySelector('#workflowScroll')?.classList.contains('empty75');
   if(!interacted&&!readSeen()&&empty&&!archiveBusy()&&!records.some(r=>r.file))open(0);
  }).catch(()=>{}).finally(()=>{
   document.removeEventListener('pointerdown',noteInteraction,true);
   document.removeEventListener('keydown',noteInteraction,true);
  });
 }
}
initBetaOnboarding();
