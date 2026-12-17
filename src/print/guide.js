// The start screen uses the same placement plan as the print renderer, without loading a demo file.
function syncStartSheet(L){
 const sample=$('.startSample');
 if(!sample)return;
 const key=$('#paperType').value;
 if($('#startSize'))$('#startSize').value=filmKey;
 for(const b of document.querySelectorAll('.startPapers button'))b.setAttribute('aria-pressed',String(key===b.dataset.paper));
 const infoEl=$('.startInfo');
 if(infoEl)infoEl.textContent=L?
  '当前默认 '+key.toUpperCase()+' · 每页最多 '+L.count+' 张':
  '当前设置无法排版，导入后可调整。';
 sample.hidden=!L;
 sample.replaceChildren();
 if(!L)return;
 const long=Math.max(L.PW,L.PH);
 sample.style.setProperty('--sample-w',String(L.PW/long));
 sample.style.setProperty('--sample-h',String(L.PH/long));
 for(const c of L.cards){
  const card=document.createElement('i');
  if(c.w>c.h)card.className='wide';
  Object.assign(card.style,{left:c.x/L.PW*100+'%',top:c.y/L.PH*100+'%',width:c.w/L.PW*100+'%',height:c.h/L.PH*100+'%'});
  sample.append(card);
 }
}
// V75: task-oriented navigation with progressive disclosure. Existing renderers and data remain unchanged.
function initGuide75(){
 const head=$('#pinnedPreview'),scroll=$('#workflowScroll'),nav=$('.workflowShortcuts');
 const labels={appearance:'相纸与外观',color:'胶片与色彩',organize:'整理当前照片',output:'排版与输出',project:'项目与备份'};
 const tabs=Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,nav.querySelector('button[aria-label="'+v+'"]')]));
 if(!head||!scroll||Object.values(tabs).some(x=>!x))return;
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
 const more=make('button','minor more75','更多');more.type='button';more.setAttribute('aria-label','更多：照片管理、项目和设置');more.onclick=()=>tabs.project.click();nav.append(more);
 tabs.organize.classList.add('secondary75');tabs.project.classList.add('secondary75');
 $('#frontImport').textContent='添加照片';
 const start=make('section','guideStart75');start.setAttribute('aria-label','开始制作');
 const preview=make('div','startPreview'),actions=make('div','startActions');
 const stage=make('div','startStage'),sample=make('div','startSample'),tag=make('span','startProofTag','CONTACT SHEET · 1:1 PRINT');
 sample.setAttribute('aria-hidden','true');tag.setAttribute('aria-hidden','true');
 stage.append(sample,tag);
 preview.append(stage);
 const eyebrow=make('div','startEyebrow','拾光印社 · Instant Film Studio');
 const heading=make('h2','');
 heading.innerHTML='制作拍立得相片<span class="startEnSub">Bespoke Instant Print Studio</span>';
 const lead=make('p','guideSteps75','本机暗房离线处理 · 胶片调色、印戳定制与直切对齐排版');
 const perks=make('div','startPerks');
 perks.setAttribute('aria-hidden','true');
 for(const [cn,en] of [['隐私离线','Local Only'],['实体比例','True Scale'],['直切对齐','Easy Trim']]){
  const pill=make('div','startPerk');
  pill.innerHTML=`<strong>${cn}</strong><span>${en}</span>`;
  perks.append(pill);
 }
 const importBtn=make('button','primary');importBtn.type='button';
 importBtn.innerHTML='选择照片 <span class="btnEn">Select Photos</span>';
 importBtn.onclick=()=>$('#frontImport').click();
 const restore=make('button','minor');restore.type='button';
 restore.innerHTML='打开项目 <span>Open</span>';
 restore.onclick=()=>{if(!archiveBusy())$('#projectImport').click();};
 const recover=make('button','minor');recover.type='button';
 recover.innerHTML='恢复草稿 <span>Draft</span>';
 recover.onclick=()=>go('project','#draftPanel');
 const saved=make('div','startSaved');saved.append(restore,recover);
 const sizes=make('div','startPapers');
 sizes.setAttribute('role','group');sizes.setAttribute('aria-label','选择打印纸');
 for(const [key,label] of [['4r','4R · 6 寸'],['5r','5R · 7 寸'],['a4','A4']]){
  const btn=make('button','minor',label);
  btn.type='button';btn.dataset.paper=key;
  btn.onclick=()=>{
   if(archiveBusy()||records.some(r=>r.file))return;
   const select=$('#paperType');
   select.value=key;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  };
  sizes.append(btn);
 }
 const initial=make('select','select');initial.id='startSize';
 initial.setAttribute('aria-label','新导入照片的默认成品尺寸');
 for(const [k,f] of Object.entries(FILMS))initial.add(new Option(PRINT_LABELS[k]+' · '+dimStr(f.w)+' × '+dimStr(f.h)+' mm',k));
 initial.value=filmKey;
 initial.onchange=()=>{if(!archiveBusy()&&!records.some(r=>r.file)&&Object.hasOwn(FILMS,initial.value)){filmKey=initial.value;relayout();}};
 const row=make('label','startSizeRow','默认相框');row.append(initial);
 preview.append(make('p','startInfo'));
 actions.append(eyebrow,heading,lead,sizes,row,importBtn,perks,saved);
 start.append(preview,actions);scroll.prepend(start);
 const hub=make('section','guideHub75'),title=make('h2'),desc=make('p'),grid=make('div','guideTasks75');hub.setAttribute('aria-label','常用操作');hub.append(title,desc,grid);start.after(hub);
 function jump(el){if(!el)return;for(let p=el;p&&p!==scroll;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;const d=el.querySelector(':scope>details.foldGroup,:scope>details.slotFold');if(d)d.open=true;el.scrollIntoView({block:'start',behavior:'smooth'});}
 function go(k,target){tabs[k].click();requestAnimationFrame(()=>{const el=typeof target==='function'?target():target?$(target):null;jump(el);});}
 const choice=k=>$('.currentPhotoSlot [data-choice46="'+k+'"]');
 function task(name,detail,action){const b=make('button','guideTask75');b.type='button';const arrow=make('span','guideArrow75','›');arrow.setAttribute('aria-hidden','true');b.append(make('strong','',name),make('span','guideTaskHint75',detail),arrow);b.onclick=action;grid.append(b);}
 const batch=$('#batchAppearance62');if(batch){const h=batch.querySelector('h2'),fold=make('details','batchFold75');fold.id='batchFold75';fold.append(make('summary','','批量修改 · 应用到多张照片'));for(const child of [...batch.children])if(child!==h)fold.append(child);batch.append(fold);h.textContent='多张照片统一设置';}
 const renames={frame:'当前照片相框样式',border:'当前照片边框颜色',caption:'相框标题、日期与纪念文字',font:'统一字体（含印戳）',crop:'裁切与镜像',stamp:'旅行印戳',orientation:'旋转与取景','photo-manage':'替换或移除照片'};
 function renameChoices(){for(const [k,v] of Object.entries(renames))for(const e of document.querySelectorAll('[data-choice46="'+k+'"]>summary>strong'))if(e.textContent!==v)e.textContent=v;}
 const oldBuild=buildSlots;buildSlots=function(){oldBuild();renameChoices();};
 const stageText={appearance:['相框与文字','编辑当前照片；多张统一设置请使用批量修改。'],color:['胶片滤镜','先选择喜欢的胶片效果，需要时再微调亮度和颜色。'],output:['保存成品','确认上方预览，选择所需输出方式。'],organize:['照片管理','调整照片顺序、替换照片、管理批次。'],project:['更多工具','照片管理、项目备份和应用设置。']};
 let last='';
 function refresh(){
  const k=scroll.dataset.step47||'appearance',has=records.some(r=>r.img);
  for(const [id,txt] of Object.entries({appearance:'相框',color:'滤镜',output:'打印'}))if(tabs[id].textContent!==txt)tabs[id].textContent=txt;
  if(nav.lastElementChild!==more)nav.append(more);
  more.setAttribute('aria-pressed',String(k==='project'||k==='organize'));
  const empty=!has&&k!=='project'&&k!=='organize';head.classList.toggle('empty75',!has);scroll.classList.toggle('empty75',empty);start.hidden=!empty;hub.hidden=empty;
  const key=k+'|'+has;if(key===last)return;last=key;
  if(has){if(k==='output'&&head.dataset.view!=='paper')$('#workflowViewToggle').click();else if(['appearance','color'].includes(k)&&head.dataset.view==='paper')$('#workflowViewToggle').click();}
  title.textContent=stageText[k][0];desc.textContent=stageText[k][1];grid.replaceChildren();
  if(k==='appearance'){
   task('成品尺寸','逐张设置或批量套用',()=>canvasOpen82('frame'));
   task('相框样式','日期戳版式',()=>go(k,()=>choice('frame')));
   task('边框颜色','改变相框纸色',()=>go(k,()=>choice('border')));
   task('旋转与取景','调整方向、裁切',()=>go(k,()=>$('.choice46[data-choice46=orientation]')));
   task('旅行印戳','地标、图案与纪念文字',()=>go(k,()=>choice('stamp')));
   task('日期与文字','编辑相框标题、日期及纪念文字',()=>go(k,()=>choice('caption')));
   task('统一字体','统一相框文字和印戳',()=>go(k,()=>choice('font')));
   task('批量修改','统一多张照片外观',()=>go(k,'#batchFold75'));
  }else if(k==='color'){
   task('胶片滤镜','预设、强度与颗粒',()=>go(k,'#pFilmThumbs54'));
   task('基础调色','亮度、冷暖等微调',()=>go(k,'#pGrade54-exposure'));
  }else if(k==='output'){
   task('打印纸与排版','纸张大小、每页照片数',()=>go(k,'#sheetOptions'));
   task('打印 / 保存 PDF','打印整批照片',()=>go(k,'#printBtn'));
   task('下载图片文件','当前页或整批图片',()=>go(k,'#pngBtn'));
  }else if(k==='project'){
   task('照片管理','排序、重复检查及替换照片',()=>go('organize','#flowBatch'));
   task('保存 / 打开项目','保留原图与编辑内容',()=>go(k,'#projectBox'));
   task('本机草稿','恢复最近一次编辑快照',()=>go(k,'#draftPanel'));
   task('应用设置','更新、安装、打印校准',()=>go(k,'#flowMaintenance'));
  }else if(k==='organize'){
   task('返回更多工具','项目与应用设置',()=>go('project','#flowProject'));task('添加照片','继续加入当前批次',()=>$('#frontImport').click());
  }
  renameChoices();
 }
 new MutationObserver(refresh).observe(scroll,{attributes:true,attributeFilter:['data-step47']});new MutationObserver(refresh).observe($('#uPhoto'),{childList:true,subtree:true});
 const oldSync=syncUnified;syncUnified=function(){oldSync();refresh();};
 const css=make('style');css.textContent=`
 .workflowShortcuts .secondary75{display:none!important}.workflowShortcuts .more75{flex:0 1 17%;min-width:46px}
 #workflowScroll .guideStart75,#workflowScroll .guideHub75{padding:14px 12px;margin:0 5px 8px;border:1px solid #414247;border-radius:12px;background:#1b1d22}
 #workflowScroll .guideStart75[hidden],#workflowScroll .guideHub75[hidden]{display:none!important}
 #workflowScroll .guideStart75 h2,#workflowScroll .guideHub75 h2{font-size:17px;color:#f1e2d0;margin:0 0 7px;line-height:1.35}
 #workflowScroll .guideStart75 p,#workflowScroll .guideHub75 p{font-size:13px;line-height:1.6;color:#c2bcb4;margin:0 0 12px}
 .guideStart75 button{width:100%;min-height:46px;margin:5px 0}.guideStart75 .guideSteps75{font-size:12px;text-align:center;margin:12px 0;color:#d8c3a9}
 .guideTasks75{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 .guideTask75{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;text-align:left;align-items:center;min-height:60px;padding:10px 9px;gap:3px 4px;background:#24262c;border:1px solid #484a50;border-radius:9px;color:#eee3d5;white-space:normal;min-width:0}
 .guideTask75 strong{font-size:14px;line-height:1.25;font-weight:650;grid-column:1;overflow-wrap:anywhere}.guideTaskHint75{font-size:11px;color:#bcb5ad;line-height:1.4;grid-column:1;overflow-wrap:anywhere}.guideArrow75{grid-column:2;grid-row:1/3;color:#cfb08f;font-size:19px}
 #workflowScroll.empty75>.grid{display:none!important}#pinnedPreview.empty75 :is(.workflowFrameView,.workflowPaperView,.workflowDigitalView,.previewTools,.creativeAccess56,#workflowViewToggle){display:none!important}
 .batchFold75{border:1px solid #49484b;border-radius:9px;padding:0 8px}.batchFold75>summary{min-height:44px;padding:12px 2px;color:#e3c9ad;cursor:pointer}
 #pinnedPreview .mode46 button{min-height:40px;font-size:13px;white-space:normal}
 @media(max-width:350px){.guideTasks75{grid-template-columns:1fr}.guideTask75{min-height:48px}.guideTask75 strong{font-size:13px}}
 `;document.head.append(css);refresh();
}
initGuide75();
