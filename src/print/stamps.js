// V65: one collapsible library for single-photo, batch and creative editing.

 // V83: one library state, one editor state. Keep custom content when changing graphics.
function switchStamp83(oldKey,newKey,raw){
 const cfg=cleanStamp66(raw),key=TRAVEL_STAMPS64[family68(newKey)]?family68(newKey):'none';
 if(key===family68(oldKey))return {key,cfg};
 // A named landmark always uses its actual Chinese name. Do not copy a hidden custom title into it.
 const next=cleanStamp66({...cfg,title:fixed68(TRAVEL_STAMPS64[key])||fixed68(TRAVEL_STAMPS64[oldKey])?'':cfg.title,icon:''});
 return {key,cfg:next};
}
function attachTravelPicker65(host,{select=null,mode='batch',outer=null}={}){
 const single=mode==='single',root=document.createElement('div');root.className='travelBank65 stampFlow83';root.dataset.mode83=mode;
 if(select)select.closest('div').classList.add('retired63');
 const bound=single?records[+select.dataset.numberreplacement]:null;
 const currentRecord=()=>bound&&records.includes(bound)&&bound===selectedPreviewRecord?bound:null;
 const initial=normalizePick68(select?.value||'none',single?bound?.stamp66:pendingStamp66);
 let chosen=TRAVEL_STAMPS64[initial.key]?initial.key:'none',cfg=initial.cfg,view=chosen==='none'?'library':'edit',sectionIndex=0,subgroup=STAMP_SECTIONS67[0].groups[0]||'',previewSeq=0;
 if(select)select.value=chosen;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
 const btn=(txt,fn,cls='minor')=>{const n=el('button',cls,txt);n.type='button';n.onclick=fn;return n;};
 const lab=(txt,input)=>{const wrap=el('label','stampField83');wrap.append(el('span','fieldlabel',txt),input);return wrap;};
 const input=(limit,placeholder)=>{const n=el('input','textInput');n.type='text';n.maxLength=limit;n.placeholder=placeholder;return n;};
 const status=el('p','stampStatus83');status.setAttribute('role','status');
 const note=el('p','filmNote stampScope83',single?'修改即时应用于当前照片。':'点击底部应用按钮后才会修改整批照片。');
 const warning=el('div','stampWarning83');warning.hidden=true;const warningText=el('p','filmNote');const frameLink=btn('选择有边框的相框',()=>{if(typeof canvasOpen82==='function')canvasOpen82('frame');});warning.append(warningText,frameLink);
 const library=el('section','stampLibrary83'),editor=el('section','stampEditor83'),libBar=el('div','stampRow83'),libTitle=el('strong','','选择印戳'),back=btn('返回编辑',()=>show('edit'));libBar.append(libTitle,back);
 const query=el('input','textInput travelSearch65');query.type='search';query.placeholder='搜索地点、图案，如故宫、西湖';query.setAttribute('aria-label','搜索印戳地点、城市或图案');
 const sections=el('div','stampTabs83');sections.setAttribute('role','group');sections.setAttribute('aria-label','印戳大类');
 const sub=el('select','select');sub.setAttribute('aria-label','印戳子类');
 const results=el('div','travelGrid65 stampResults83'),resultNote=el('p','filmNote');
 const noStamp=btn('不使用印戳',()=>choose('none'));noStamp.classList.add('travelNone65');
 const searchHint=el('p','filmNote stampSearchHint84','具体地标通过搜索查找，例如故宫、西湖、长城。');library.append(libBar,query,searchHint,sections,sub,resultNote,results,noStamp);
 const editorBar=el('div','stampRow83'),editName=el('strong'),change=btn('更换印戳',()=>show('library',true)),remove=btn('移除',()=>choose('none'));editorBar.append(editName,change,remove);
 const preview=el('canvas','stampActual83');preview.width=360;preview.height=100;preview.setAttribute('aria-label','实际相框文字区域预览');
 const previewLabel=el('p','filmNote','相框底部效果（与实际排版一致）');
 const title=input(24,'填写想显示的文字，可留空'),subtitle=input(40,'可填写日期、路线或纪念文字');
 const titleField=lab('印戳文字',title),subtitleField=lab('第二行文字（选填）',subtitle);
 const fixedLabel=el('p','filmNote stampFixed83');fixedLabel.hidden=true;

 const advanced=el('details','stampAdvanced83'),advSummary=el('summary','','更多文字样式');advanced.append(advSummary);
 const iconTitle=el('p','fieldlabel','更换同类图案'),iconBank=el('div','stampIcons68');
 const size=el('input','stampSize71');size.type='range';size.min='80';size.max='125';size.step='5';size.setAttribute('aria-label','印戳文字大小');
 const sizeLabel=el('span','fieldlabel');const sizeField=el('label','stampField83');sizeField.append(sizeLabel,size);
 const layout=el('select','select');layout.add(new Option('自动显示已填写的两行文字','standard'));layout.add(new Option('仅显示主标题','simple'));
 const font=el('select','select');for(const [k,v] of Object.entries(FONT_STYLES))font.add(new Option(v.name,k));
 const weight=el('select','select');for(const [k,v] of [[400,'常规'],[500,'中等'],[600,'半粗'],[700,'粗体']])weight.add(new Option(v,String(k)));
 const fontField=lab('贴纸字体',font),weightField=lab('文字粗细',weight);
 fontField.hidden=weightField.hidden=true;
 const layoutField=lab('文字布局',layout);
 const fontNote=el('p','filmNote','相框印戳自动跟随左侧水印字体、字重和颜色。');
 advanced.append(sizeField,layoutField,fontField,weightField,fontNote);iconBank.classList.add('stampVariants83');

 editor.append(editorBar,previewLabel,preview,fixedLabel,titleField,subtitleField,iconTitle,iconBank ,advanced);
 root.append(note,status,warning,library,editor);host.append(root);
 function recordForPreview(){
  if(single&&currentRecord())return currentRecord();

  const r=selectedPreviewRecord;
  return {...(r||{}),date:r?.date||'----.--.--',captionMode:$('#batchCaptionMode')?.value||r?.captionMode||'meta',captionText:$('#batchCaptionText')?.value||r?.captionText||'',fontStyle:$('#batchFontStyle')?.value||'auto',frameStyle:$('#batchFrameStyle')?.value||'classic',borderColor:$('#batchBorderColor')?.value||r?.borderColor||'white'};
 }
 function filmForPreview(){return filmOf(single?currentRecord():selectedPreviewRecord);}
 function updateStatus(){
  const v=TRAVEL_STAMPS64[chosen];
  status.textContent=v?(single?'当前印戳：':'待应用：')+(fixed68(v)?v.name:(cfg.title.trim()||v.name)):'未使用印戳';
  back.hidden=!v;
  const f=filmForPreview(),borderless=f&&f.photoY+f.imgH>=f.h-.05;
  warning.hidden=!(borderless&&single);
  warningText.textContent='当前相框无底部留白，印戳无法显示。可先选择有边框的相框。';
  for(const b of results.querySelectorAll('[data-stamp65]'))b.setAttribute('aria-pressed',String(b.dataset.stamp65===chosen));
 }
 function drawPreview(){
  if(view!=='edit'||!TRAVEL_STAMPS64[chosen])return;
  const v=TRAVEL_STAMPS64[chosen],rr=recordForPreview(),seq=++previewSeq;
  const render=()=>{
   if(seq!==previewSeq||view!=='edit'||!TRAVEL_STAMPS64[chosen])return;

   const f=filmOf(rr),base=f.photoY+f.imgH,unit=360/f.w;
   if(f.h-base<.05){preview.width=360;preview.height=65;const p=preview.getContext('2d');p.fillStyle='#26282e';p.fillRect(0,0,360,65);p.fillStyle='#e4c8a8';p.font='14px sans-serif';p.textAlign='center';p.fillText('当前相框没有印戳区域',180,37);return;}
   preview.width=360;preview.height=Math.max(1,Math.round((f.h-base)*unit));const p=preview.getContext('2d');
   const rec={...rr,img:null,numberReplacement:chosen,stamp66:cleanStamp66(cfg)},pal=borderPalette(rec),style=rec.frameStyle||'classic';p.fillStyle=pal.fill;p.fillRect(0,0,preview.width,preview.height);
   const previous=[ctx,renderPpi,calibration];ctx=p;renderPpi=unit*25.4;calibration={scale:1,dx:0,dy:0,angle:0};try{drawBottomStyleNative(f,rec,style,0,-base,true);}finally{[ctx,renderPpi,calibration]=previous;}
  };
  render();const a=stampValue66(v,cfg,true,rr),text=[a.title,a.subtitle,rr?.date,rr?styleSecondLine(rr,rr.frameStyle):'',rr?styleHeaderText(rr,rr.frameStyle):''].filter(Boolean).join(' '),jobs=fontTasks72(a.font,text);if(jobs.length)Promise.all(jobs).then(()=>{if(root.isConnected&&seq===previewSeq)render();},()=>{});
 }
 function syncIcons(){
  const options=iconOptions68(chosen);iconBank.replaceChildren();iconTitle.hidden=iconBank.hidden=options.length<2;
  for(const [id,v] of options){const b=btn('',()=>{if(archiveBusy())return;cfg.icon=id;markIcons();commit();drawPreview();},'minor');b.dataset.icon83=id;b.setAttribute('aria-label',v.name);const c=el('canvas');c.width=72;c.height=48;const p=c.getContext('2d');p.scale(2.5,2.5);p.translate(2,1.5);p.strokeStyle='#e4c8a8';p.lineWidth=.8;p.lineCap='round';p.lineJoin='round';p.stroke(new Path2D(v.path));b.append(c,el('span','',v.name));iconBank.append(b);}
  markIcons();
 }
 function markIcons(){for(const b of iconBank.children)b.setAttribute('aria-pressed',String(b.dataset.icon83===(cfg.icon||chosen)));}
 function syncFields(){
  const v=TRAVEL_STAMPS64[chosen],fixed=fixed68(v);
  editName.textContent=v?.name||'编辑印戳';titleField.hidden=fixed;fixedLabel.hidden=!fixed;fixedLabel.textContent=fixed?'地点名称：'+v.name+'（固定中文名称）':'';
  title.value=cfg.title;subtitle.value=cfg.subtitle;size.value=String(Math.round(cfg.fontScale*100));sizeLabel.textContent='文字大小 · '+size.value+'%';layout.value=cfg.layout;font.value=cfg.font;weight.value=String(cfg.fontWeight);
  subtitleField.hidden=cfg.layout==='simple';updateStatus();
 }
 function syncEditor(){syncFields();if(view==='edit'){syncIcons();drawPreview();}}
 function show(next,locate=false){
  if(next==='edit'&&!TRAVEL_STAMPS64[chosen])next='library';view=next;library.hidden=view!=='library';editor.hidden=view!=='edit';root.dataset.view83=view;
  if(view==='library'){if(locate){query.value='';const v=TRAVEL_STAMPS64[chosen];if(chosen.startsWith('cn_')&&v){query.value=v.name;}else{const i=STAMP_SECTIONS67.findIndex(x=>x.match(chosen,v));if(i>=0){sectionIndex=i;const section=STAMP_SECTIONS67[i];subgroup=section.groups.length?section.group(v):'';}}}renderLibrary();}
  else{syncEditor();}
  updateStatus();
 }
 function commit(){
  cfg=cleanStamp66(cfg);if(select)select.value=chosen;
  if(single){const r=currentRecord();if(!r||archiveBusy())return;const old=cleanStamp66(r.stamp66);
   if(r.numberReplacement===chosen&&JSON.stringify(old)===JSON.stringify(cfg))return;
   r.stamp66=cleanStamp66(cfg);r.numberReplacement=chosen;draw();
  }else pendingStamp66=cleanStamp66(cfg);
 }
 function choose(key){
  if(archiveBusy())return;const next=switchStamp83(chosen,key,cfg);chosen=next.key;cfg=next.cfg;advanced.open=false;commit();show(chosen==='none'?'library':'edit');
  // Stay at the editing section, not at the former location of a long library list.
  if(root.isConnected&&outer?.open&&$('#workflowScroll')?.dataset.tool76==='stamp')requestAnimationFrame(()=>{if(root.isConnected)root.scrollIntoView({block:'start',behavior:'auto'});});
 }
 function update(){
  if(archiveBusy()||!TRAVEL_STAMPS64[chosen])return;
  cfg=cleanStamp66({...cfg,title:fixed68(TRAVEL_STAMPS64[chosen])?'':title.value,subtitle:subtitle.value,layout:layout.value,font:font.value,fontSource:'follow',fontScale:Number(size.value)/100,fontWeight:Number(weight.value)});
  sizeLabel.textContent='文字大小 · '+size.value+'%';subtitleField.hidden=cfg.layout==='simple';commit();updateStatus();drawPreview();
 }
 title.addEventListener('input',update);subtitle.addEventListener('input',update);size.addEventListener('input',update);layout.addEventListener('change',update);font.addEventListener('change',update);weight.addEventListener('change',update);

 const allEntries=Object.entries(TRAVEL_STAMPS64).filter(([k])=>!MERGED68[k]);
 const tabButtons=STAMP_SECTIONS67.map((section,i)=>{const b=btn(section.name,()=>{sectionIndex=i;subgroup=section.groups[0]||'';query.value='';renderLibrary();});sections.append(b);return b;});
 function renderLibrary(){
  if(view!=='library')return;const q=normalizeStampQuery84(query.value),section=STAMP_SECTIONS67[sectionIndex];
  sections.hidden=!!q;sub.hidden=!!q||!section.groups.length;searchHint.hidden=!!q;
  for(let i=0;i<tabButtons.length;i++)tabButtons[i].setAttribute('aria-pressed',String(i===sectionIndex));
  if(!q&&section.groups.length){const groups=['',...section.groups];if(!groups.includes(subgroup))subgroup='';sub.replaceChildren(...groups.map(k=>new Option(k||'全部'+section.name,k)));sub.value=subgroup;}
  const entries=q?searchStampEntries84(allEntries,q):allEntries.filter(([k,v])=>!k.startsWith('cn_')&&section.match(k,v)&&(!subgroup||section.group(v)===subgroup));
  resultNote.textContent=entries.length?(q?'搜索结果 · ':'')+entries.length+' 款，点击选择':'未找到相关印戳。可尝试城市名、景点别名，或清空搜索后使用自定义模板。';
  results.replaceChildren();for(const [key,v] of entries){const b=btn('',()=>choose(key),'minor');b.dataset.stamp65=key;b.setAttribute('aria-label',v.name);b.setAttribute('aria-pressed',String(key===chosen));const c=el('canvas');c.width=108;c.height=60;const p=c.getContext('2d');p.save();p.translate(18,6);p.scale(3,3);p.strokeStyle='#e4c8a8';p.lineWidth=.8;p.lineJoin='round';p.lineCap='round';p.stroke(new Path2D(v.path));p.restore();b.append(c,el('span','',v.name));results.append(b);}
 }
 query.addEventListener('input',renderLibrary);sub.addEventListener('change',()=>{subgroup=sub.value;renderLibrary();});
 if(select)select.addEventListener('stamprestore66',()=>{const n=normalizePick68(select.value||'none',single?currentRecord()?.stamp66:batchStamp66);chosen=TRAVEL_STAMPS64[n.key]?n.key:'none';cfg=n.cfg;select.value=chosen;if(mode==='batch')pendingStamp66=cleanStamp66(cfg);show(chosen==='none'?'library':'edit');});
 function refreshPicker(){
  if(outer&&!outer.open)return;
  if(view==='library'&&!results.childElementCount)renderLibrary();
  if(view==='edit'&&!iconBank.childElementCount)syncIcons();
  updateStatus();
  drawPreview();
 }
 root.addEventListener('stampfontrefresh71',refreshPicker);
 if(outer)outer.addEventListener('toggle',refreshPicker);
 // Inactive per-photo editors stay lightweight until their actual tool is opened.
 if(single&&!outer?.open){library.hidden=view!=='library';editor.hidden=view!=='edit';root.dataset.view83=view;syncFields();}else show(view);
 return root;
}
function initTravelStamps64(){
 const batch=$('#stampBatch63'),select=$('#batchNumberReplacement'),apply=$('#applyNumberBadgeBatch'),note=$('#numberBadgeStatus');
 const root=attachTravelPicker65(batch,{select,mode:'batch'});apply.closest('.miniBtns').before(root);for(const id of ['batchFontStyle','batchFrameStyle'])$('#'+id)?.addEventListener('change',()=>root.dispatchEvent(new Event('stampfontrefresh71')));note.textContent='固定地标仅保留中文名称；其他文字由用户填写。';
 foldContainer(batch,'travel-batch65',false);

 const css=document.createElement('style');css.textContent='.travelBank65{margin:6px 0;min-width:0}.travelBank65 .filmNote{font-size:12px;line-height:1.5;overflow-wrap:anywhere}.travelSearch65{width:100%;min-height:44px;font-size:16px;margin:4px 0 8px}.travelNone65{width:100%;min-height:44px}.travelGroup65{border:1px solid #464249;border-radius:9px;margin:6px 0;padding:0 8px}.travelGroup65[hidden]{display:none!important}.travelTop67>summary{font-weight:650}.travelTop67 .travelGroup65>summary{font-weight:400}.travelGroup65>summary{cursor:pointer;padding:12px 3px;min-height:44px;font-size:13px;color:#e7d2ba;box-sizing:border-box}.travelGrid65{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,92px),1fr));gap:6px;padding:0 0 8px}.travelGrid65 button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:7px 4px;min-height:75px;min-width:0;font-size:12px;white-space:normal;overflow-wrap:anywhere}.travelGrid65 canvas{display:block;width:100%;max-width:150px;height:auto;object-fit:contain}.stampIcons68{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,76px),1fr));gap:6px;margin:6px 0 12px}.stampIcons68[hidden]{display:none!important}.stampIcons68 button{min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 3px;font-size:11px;white-space:normal;overflow-wrap:anywhere;min-height:62px}.stampIcons68 button canvas{width:54px;height:36px;max-width:100%;margin:0}.stampIcons68 button[aria-pressed=true]{border-color:#e0c3a6;background:#46362a}.stampEdit66 [hidden]{display:none!important}.stampEdit66 .stampSize71{width:100%;min-height:32px;accent-color:#e0c3a6}.stampEdit66{padding-bottom:10px}.stampEdit66 canvas{width:100%;max-width:360px;display:block;margin:6px auto}.stampEdit66 input,.stampEdit66 select{min-height:44px;font-size:16px}.travelBank65 details[hidden]{display:none!important}.travelGrid65 button[aria-pressed=true]{border-color:#e0c3a6;background:#46362a}';document.head.append(css);
}
initTravelStamps64();
{const css83=document.createElement('style');css83.textContent="\n .stampFlow83 [hidden]{display:none!important}.stampFlow83{padding:3px 0;min-width:0}.stampScope83{margin:3px 0 8px}.stampStatus83{font-size:12px;color:#e6c7a8;margin:5px 0 8px;overflow-wrap:anywhere}.stampRow83{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0 8px}.stampRow83 strong{flex:1 1 100px;min-width:0;overflow-wrap:anywhere;font-size:14px}.stampRow83 button{min-height:44px;padding:7px 10px;font-size:12px}\n .stampTabs83{display:flex;gap:5px;margin:5px 0;flex-wrap:wrap}.stampTabs83 button{flex:1 1 80px;min-height:44px;padding:7px 4px;font-size:13px;white-space:normal}.stampTabs83 button[aria-pressed=true]{color:#fff1de;background:#4c3a2f;border-color:#dfc0a1}.stampLibrary83>select{width:100%;min-height:44px;font-size:16px;margin:5px 0}.stampResults83{grid-template-columns:repeat(auto-fit,minmax(min(100%,88px),1fr))}.stampResults83 button canvas{max-width:90px}.stampResults83 button{min-height:76px}\n .stampActual83{width:100%;height:auto;max-width:360px;display:block;margin:4px auto 10px;border:1px solid #48474b;border-radius:4px}.stampField83{display:block;margin:8px 0}.stampField83 .textInput,.stampField83 .select{width:100%;min-height:44px;font-size:16px}.stampField83 input[type=range]{width:100%;min-height:36px;accent-color:#dfc0a1}.stampAdvanced83{border:1px solid #48474b;border-radius:8px;padding:0 9px;margin:10px 0}.stampAdvanced83 summary{min-height:44px;box-sizing:border-box;padding:12px 0;cursor:pointer;color:#dfc7ad;font-size:13px}.stampEditor83>button{width:100%;min-height:44px;margin:6px 0}.stampWarning83{border:1px solid #766049;padding:8px;border-radius:7px;margin:8px 0}.stampWarning83 button{min-height:44px;width:100%}\n #workflowScroll[data-tool76=stamp] .currentPhotoSlot .choice46[data-choice46=stamp]>summary{display:none!important}#workflowScroll[data-tool76=stamp] .currentPhotoSlot .choice46[data-choice46=stamp]{border:0;background:transparent}#workflowScroll[data-tool76=stamp] .currentPhotoSlot .choice46[data-choice46=stamp]>.choiceBody46{border:0;padding:0 4px}\n @media(max-width:360px){.stampResults83{grid-template-columns:repeat(3,minmax(0,1fr))}.stampRow83 button{padding:6px 7px}.stampTabs83 button{font-size:12px}}\n";css83.textContent+=".stampVariants83{display:flex!important;overflow-x:auto;gap:6px;overscroll-behavior-x:contain;padding:3px 0 6px}.stampVariants83[hidden]{display:none!important}.stampVariants83 button{flex:0 0 72px;min-height:64px}.stampVariants83 button canvas{width:50px;max-width:100%}";document.head.append(css83);}
