// Beta-only transformations against the verified, pinned print shell.
module.exports = function editor(source,read){
 let s=source;
 function edit(from,to){
  const start=s.indexOf(from);
  if(start<0||s.indexOf(from,start+1)>=0)throw Error('Missing or ambiguous editor anchor: '+from);
  s=s.slice(0,start)+to+s.slice(start+from.length);
 }
 function block(from,until,to){
  const start=s.indexOf(from),end=s.indexOf(until,start);
  if(start<0||end<=start)throw Error('Missing editor block '+from);
  edit(s.slice(start,end),to);
 }
 s=s.replace('</style>',()=>read('beta/editor.css')+'</style>');
 // Keep project import/export and local storage intact. The editor now shows
 // the actual draft, print and settings controls without a second shortcut hub.
 edit("更多：照片管理、项目和设置","更多：草稿、打印与设置");
 edit("照片管理、项目保存、批量操作及设置。","草稿、打印校准与应用设置。");
 edit("项目备份和应用设置。","打印与应用设置。");
 edit('hub.hidden=empty;', "hub.hidden=empty||k==='project';");
 block("   task('照片管理',","  }else if(k==='organize')", "   // More already contains the live controls.\n");
 edit("maintenance.prepend(appInfo);","maintenance.append(appInfo);");
 edit("appInfo.after(license72);","$('#workflowSettings').append(license72);");
 edit("project.append($('#projectBox'),$('#draftPanel'),$('#printJobBox'));",
  "project.append($('#projectBox'),$('#draftPanel'),$('#printJobBox'));$('#projectBox').hidden=true;");
 // Keep file recovery available inside the draft disclosure for existing users.
 edit("maintenance.append(appInfo);",`maintenance.append(appInfo);
 const restore=$('#projectImport').closest('label'),backup=$('#saveProject');
 restore.firstChild.textContent='从备份恢复';backup.textContent='备份到文件';
 const backupActions=document.createElement('div');backupActions.className='miniBtns fileRecovery';
 backupActions.append(backup,restore);
 const backupStatus=$('#projectStatus');backupStatus.textContent='备份包含原图与编辑设置，可跨设备恢复。';
 $('#draftPanel').append(backupActions,backupStatus);`);
 edit("05 / 打印批次记录","打印记录");
 block("const batchEntry=btn('整批独立设置'",'context.after(moreTools);','');
 edit("$('.moreTools76').prepend(multiBtn);", "multiBtn.hidden=true;panel.append(multiBtn);\n const settings=button('整批统一设置',()=>open('batch'));heading.after(settings);");
 edit("copy.textContent='复制当前照片的效果';","copy.textContent='从当前照片复制效果';");
 edit("fold.prepend(copy);",`fold.prepend(copy);
  const order=$('#sortPhotos')?.closest('.box');
  if(order){order.querySelector('summary strong').textContent='排序与查重';copy.after(order);}`);
 edit("b.setAttribute('aria-label','批量复制照片效果');","b.setAttribute('aria-label','批量');");
 edit("if(!archiveBusy())toggleMulti.click();","if(!archiveBusy()){if(scroll.dataset.tool76==='batch')canvasOpen82('idle');else toggleMulti.click();}");
 edit("String(!multi.hidden));};new MutationObserver(sync)", "String(!multi.hidden||scroll.dataset.tool76==='batch'));};new MutationObserver(sync).observe(scroll,{attributes:true,attributeFilter:['data-tool76']});new MutationObserver(sync)");
 // Never close the only stamp panel when a phone switches thumbnails.
 edit("if(active==='frame'||!compactUI104())openGroups();","if(active==='stamp')scroll.scrollTop=0;if(active==='frame'||active==='stamp'||!compactUI104())openGroups();");
 edit("stamp:'旅行印戳',orientation", "stamp:'相框印戳',orientation");
 edit("图案与地名组成纪念章，可编辑主标题、副标题及字体。","选一个图案，按需填写纪念文字。");
 block('const STAMP_SECTIONS67=','// V84:',read('beta/scene-stamps.js'));
 edit("搜索地点、图案，如故宫、西湖","搜索美食、合影、故宫等");
 edit("搜索印戳地点、城市或图案","搜索场景、图案或地标");
 block(" const searchHint=el('p','filmNote stampSearchHint84'",' const editorBar=',` let searching=false;
 const searchButton=btn('搜索',()=>{searching=!searching;query.value='';renderLibrary();if(searching)query.focus();});
 library.append(libBar,sections,query,sub,resultNote,results,noStamp);
`);
 edit("back.hidden=!v;", "back.hidden=libBar.hidden=!v;noStamp.hidden=!v&&single;");
 block("if(locate){query.value='';","renderLibrary();}\n  else{syncEditor();}",`if(locate){
    query.value='';searching=false;sectionIndex=0;subgroup='';
    const v=TRAVEL_STAMPS64[chosen];
    if(chosen.startsWith('cn_')&&v){searching=true;query.value=v.name;}
    else if(v&&!sceneOrder(single?bound?.takenAt:null).some(id=>'geo_'+id===chosen)){
     const i=STAMP_SECTIONS67.findIndex(x=>x.match(chosen,v));
     if(i>=0){sectionIndex=i;subgroup=STAMP_SECTIONS67[i].group?.(v)||'';}
    }
   }`);
 block(" const tabButtons=STAMP_SECTIONS67.map", "  results.replaceChildren();for(const [key,v] of entries)",` const tabButtons=STAMP_SECTIONS67.map((section,i)=>{
  const b=btn(section.name,()=>{searching=false;sectionIndex=i;subgroup=section.groups[0]||'';query.value='';renderLibrary();});
  sections.append(b);return b;
 });
 sections.append(searchButton);
 function renderLibrary(){
  if(view!=='library')return;
  const q=normalizeStampQuery84(query.value),section=STAMP_SECTIONS67[sectionIndex];
  query.hidden=!searching;sub.hidden=searching||!section.groups.length;
  searchButton.setAttribute('aria-pressed',String(searching));
  tabButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(!searching&&i===sectionIndex)));
  if(!sub.hidden){
   const groups=['',...section.groups];if(!groups.includes(subgroup))subgroup='';
   sub.replaceChildren(...groups.map(k=>new Option(k||'全部场景',k)));sub.value=subgroup;
  }
  let entries;
  if(searching)entries=searchStampEntries84(allEntries,q);
  else if(section.recommended)entries=sceneOrder(single?bound?.takenAt:null).map(id=>['geo_'+id,TRAVEL_STAMPS64['geo_'+id]]);
  else if(section.groups.length){
   const ids=subgroup?sceneGroups[subgroup]:Object.values(sceneGroups).flat();
   entries=ids.map(id=>'geo_'+id).filter(k=>!MERGED68[k]).map(k=>[k,TRAVEL_STAMPS64[k]]);
  }else entries=allEntries.filter(([key,v])=>section.match(key,v));
  resultNote.hidden=!searching;
  resultNote.textContent=!q?'可搜场景或地标，如生日、西湖、长城。':entries.length?'搜索结果 · '+entries.length+' 款':'没有找到，试试其他关键词或自定义。';
`);
 edit("query.addEventListener('input',renderLibrary);","query.addEventListener('input',()=>{searching=true;renderLibrary();});");
 // Single-photo tools never start a batch. Keep all eight copy options in multiPanel82.
 block('<button class="primary" id="quickAll"', '<button class="minor" id="gradeReset"', '');
 edit('套用范围：胶片、强度、颗粒、LUT、四项基础调色。不会改变其他照片的文字、边框、印戳或裁切。','仅调整当前照片。');
 edit('#quickEditor input,#quickAll,#gradeReset','#quickEditor input,#gradeReset');
 block("$('#quickAll').onclick=", "$('#quickImport').onclick=", '');
 block(" const batch=document.createElement('button');batch.type='button';batch.id='pApplyAll55';", '\n', '');
 edit('#pApplyAll55{width:100%;margin-top:10px}', '');
 edit('batch.disabled=archiveBusy()||records.filter(x=>x.img).length<2;', '');
 block(' batch.onclick=()=>{const r=target(),list=records.filter(x=>x.img);', '\n', '');

 // Move the existing controls with their handlers. Leave the LUT file picker and library
 // in the single-photo editor so changing photos can still rebuild its slot safely.
 edit("const color=createSection('batchColor62','批量预设与后续照片','color',look);", "appearance.append(look);");
 block(" const groupNote=document.createElement('p');groupNote.className='filmNote scope62';", '\n', '');
 edit("el.closest('#batchColor62')?'胶片与色彩':null", "null");
 edit("fold.append(frame,rotate,stamp,caption,panel);",`
  const lut=document.createElement('div');lut.className='box';lut.id='batchLutPanel';
  lut.innerHTML='<div class="itemHead"><strong>整批 LUT 调色</strong></div>';
  lut.append($('#batchLutSelect').parentElement,$('#batchLutStrength').closest('.line2'));
  fold.append(frame,rotate,stamp,caption,panel,$('#filmBox'),lut);
  foldContainer(lut,'batch-lut',false);`);
 edit("task('成品尺寸','逐张设置或批量套用'", "task('成品尺寸','逐张设置成品尺寸'");
 edit("   task('批量修改','统一多张照片外观',()=>go(k,'#batchFold75'));\n", '');
 edit(",copy=n('button','minor','复制相框和边框颜色…')", '');
 edit("warning.setAttribute('role','status');copy.type='button';", "warning.setAttribute('role','status');");
 block(" const chooseMany=n('button','minor','批量套用尺寸…');", " const box=$('#filmButtons'),meta=$('#filmMeta');", '');
 edit('bar.append(sizeTitle,chooseMany);', 'bar.append(sizeTitle);');
 edit('panel.append(status,sizes,warning,styleTitle,bank,desc,colorTitle,colors,copy);',
      'panel.append(status,sizes,warning,styleTitle,bank,desc,colorTitle,colors);');
 edit('  chooseMany.hidden=loaded.length<2;chooseMany.disabled=!bound||busy;\n','');
 edit('copy.hidden=noBand||loaded.length<2;copy.disabled=!bound||busy;','');
 block(' copy.onclick=()=>{\n  if(!archiveBusy()&&bound===selectedPreviewRecord)', ' const old=renderSharedEditor;', '');
 edit(" return (keys=['frame','border'])=>setMulti(true,true,keys);\n",'');
 edit('const copyFrameEffects=initCanvasUX82();','initCanvasUX82();');
 // Keep the pinned formal shell untouched. Only the active Beta has artwork.
 edit('function filmOf(r){return FILMS[sizeKeyOf(r)];}',read('beta/frame-art.js')+
  '\nfunction filmOf(r){return artFilm27(r,FILMS[sizeKeyOf(r)]);}');
 edit('function makeRecord(i){return {slot:i,',"function makeRecord(i){return {slot:i,artFrame:'',artInset:false,");
 for(const field of ['printKeys82','PROJECT_SERIAL_FIELDS']){
  edit(field+"=['printSize',",field+"=['artFrame','artInset','printSize',");
 }
 edit("label:'相框样式',fields:['frameStyle']","label:'相框样式',fields:['frameStyle','artFrame','artInset']");
 edit('r.autoRotate=metadata.autoRotate===true;',`r.autoRotate=metadata.autoRotate===true;
 r.artFrame=artKeys27.includes(metadata.artFrame)?metadata.artFrame:'';
 r.artInset=!!r.artFrame&&metadata.artInset===true;`);
 edit(' // Preserve full-bleed photo area:',` if(rec?.img&&rec.artFrame)drawArt27(rec,ph,cardMode);
 // Preserve full-bleed photo area:`);
 // PNG, ZIP, PDF (including proof) and browser print must all wait for artwork.
 edit('await prepareFonts72(records);const b=await pageBlob', 'await preparePrintAssets27(pageRecords(pageIndex));const b=await pageBlob');
 edit('await prepareFonts72(records);const files=', 'await preparePrintAssets27(records);const files=');
 edit('await prepareFonts72(single?', 'await preparePrintAssets27(single?');
 edit('await prepareFonts72(records);const L=currentLayout,pgs=', 'await preparePrintAssets27(records);const L=currentLayout,pgs=');
 edit('panel.append(status,sizes,warning,styleTitle,bank,desc,colorTitle,colors);',`panel.append(status);
 const syncArt=initArt27(n,panel);
 panel.append(sizes,warning,styleTitle,bank,desc,colorTitle,colors);`);
 edit('if(!active){bound=null;lastKey=null;return;}','if(!active){syncArt(null,true);bound=null;lastKey=null;return;}');
 edit('noBand=f.photoY+f.imgH>=f.h-.05,busy=archiveBusy();',`noBand=f.photoY+f.imgH>=f.h-.05,busy=archiveBusy();
  syncArt(bound,busy);`);
 edit("warning.hidden=!noBand;warning.textContent=noBand?'当前为无边框相纸，实际成品不显示相框文字或边框。可在上方换成有留白的尺寸。':'';",
  "warning.hidden=!noBand;warning.textContent=bound?.artFrame&&key!=='zink20'?'跨年相框已铺满成品，原有日期和印戳已暂时隐藏。':'ZINK 无日期栏，可直接使用跨年相框。';");
 edit("if(!L)return '无边框相纸不印文字和印戳。可在相框中更换相纸规格。';",`if(!L)return r.artFrame&&sizeKeyOf(r)!=='zink20'?'请在「相框」中勾选「保留相纸留白、日期与印戳」以显示底栏。':'无边框相纸不印文字和印戳。可在相框中更换相纸规格。';`);
 edit("?' · 无边框，不印日期栏':native?", "?(r.artFrame?' · 跨年相框，不印日期栏':' · 无边框，不印日期栏'):native?");
 // IFS-STAMP-012: exact variant search, intent ranking, unified 6-category
 // recommendations, and decoupled legacy icon resolution.
 block('function searchStampEntries84(entries,value){','// V68:',`function searchStampEntries84(entries,value){
 const q=normalizeStampQuery84(value);if(!q)return [];
 const terms=q.split(' ').filter(Boolean);
 const compact=x=>normalizeStampQuery84(x).replace(/[\\s·・\\-_.，,、/]+/g,'');
 const cq=compact(q);
 const tokens=x=>normalizeStampQuery84(x).split(/[\\s·・\\-_.，,、/]+/).filter(Boolean);
 const ranked=[];
 for(const [key,v] of entries){
  const name=normalizeStampQuery84(v.name),en=normalizeStampQuery84(v.en),extra=key.startsWith('cn_')?LANDMARK_ALIASES84[key.slice(3)]||'':'';
  const index=normalizeStampQuery84([v.name,v.en,v.group,v.subgroup,v.aliases,extra].filter(Boolean).join(' '));
  if(!terms.every(t=>index.includes(t))&&!compact(index).includes(cq))continue;
  const exact=name===q||en===q||compact(name)===cq||compact(en)===cq;
  const exactToken=tokens(v.aliases).includes(q)||tokens(extra).includes(q);
  const named=name.includes(q)||en.includes(q)||compact(name).includes(cq)||compact(en).includes(cq);
  const alias=normalizeStampQuery84(extra).includes(q);
  ranked.push({key,v,score:exact?100:exactToken?90:named?80:alias?65:key.startsWith('cn_')?40:20});
 }
 return ranked.sort((a,b)=>b.score-a.score).map(({key,v})=>[key,v]);
}
`);
 block('function iconOptions68(key){','function keyFor68(v){',`function legacyIconOptions68(key){
 const k=family68(key),v=TRAVEL_STAMPS64[k];if(!v)return [];
 const own=[[k,v],...Object.entries(MERGED68).filter(([,p])=>p===k).map(([id])=>[id,TRAVEL_STAMPS64[id]]),...(EXTRA_FOR68[k]||[]).map(id=>[id,EXTRA_ICONS68[id]])];
 if(k.startsWith('cn_'))return own;
 const group=v.template?({place:'地点与方位',coords:'地点与方位',route:'行程记录',memory:'行程记录',weather:'行程记录'})[v.template]:v.subgroup;
 for(const [id,a] of Object.entries(TRAVEL_STAMPS64))if(id.startsWith('geo_')&&a.subgroup===group&&!own.some(([x])=>x===id))own.push([id,a]);
 return own;
}
function iconOptions68(key){
 const k=family68(key),v=TRAVEL_STAMPS64[k];if(!v)return [];
 const own=[[k,v],...Object.entries(MERGED68).filter(([,p])=>p===k).map(([id])=>[id,TRAVEL_STAMPS64[id]]),...(EXTRA_FOR68[k]||[]).map(id=>[id,EXTRA_ICONS68[id]])];
 if(k.startsWith('cn_'))return own;
 const group=v.template?({place:'地点与方位',coords:'地点与方位',route:'行程记录',memory:'行程记录',weather:'行程记录'})[v.template]:sceneGroupFor.get(k);
 for(const id of sceneGroups[group]||[]){
  const full='geo_'+id;
  if(!MERGED68[full]&&TRAVEL_STAMPS64[full]&&!own.some(([x])=>x===full))own.push([full,TRAVEL_STAMPS64[full]]);
 }
 return own;
}
function resolveStampIcon68(key,id){
 if(!id)return null;
 const lookup=options=>options.find(([candidate])=>candidate===id)?.[1];
 return lookup(iconOptions68(key))||lookup(legacyIconOptions68(key))||null;
}
`);
 edit("icons=iconOptions68(key),icon=icons.find(([id])=>id===x.icon)?.[1]||v",
      "icon=resolveStampIcon68(key,x.icon)||v");
 block('function switchStamp83(oldKey,newKey,raw){','function attachTravelPicker65(',`function switchStamp83(oldKey,newKey,raw,icon){
 const cfg=cleanStamp66(raw),key=TRAVEL_STAMPS64[family68(newKey)]?family68(newKey):'none';
 const hasIcon=icon!==undefined;
 if(key===family68(oldKey)){
  if(!hasIcon)return {key,cfg};
  const valid=icon===''||resolveStampIcon68(key,icon);
  return {key,cfg:cleanStamp66({...cfg,icon:valid?icon:cfg.icon})};
 }
 // A named landmark always uses its actual Chinese name. Do not copy a hidden custom title into it.
 const nextIcon=hasIcon&&icon&&resolveStampIcon68(key,icon)?icon:'';
 const next=cleanStamp66({...cfg,title:fixed68(TRAVEL_STAMPS64[key])||fixed68(TRAVEL_STAMPS64[oldKey])?'':cfg.title,icon:nextIcon});
 return {key,cfg:next};
}
`);
 edit("for(const b of results.querySelectorAll('[data-stamp65]'))b.setAttribute('aria-pressed',String(b.dataset.stamp65===chosen));",
      "for(const b of results.querySelectorAll('[data-stamp65]')){const ik=b.dataset.icon65||'';const active=ik?(b.dataset.stamp65===chosen&&cfg.icon===ik):(b.dataset.stamp65===chosen&&(!cfg.icon||cfg.icon===chosen));b.setAttribute('aria-pressed',String(active));}");
 edit("const options=iconOptions68(chosen);iconBank.replaceChildren();iconTitle.hidden=iconBank.hidden=options.length<2;",
      "const options=iconOptions68(chosen);const currentLegacy=cfg.icon&&!options.some(([id])=>id===cfg.icon)?legacyIconOptions68(chosen).find(([id])=>id===cfg.icon):null;const displayOptions=currentLegacy?[currentLegacy,...options]:options;iconBank.replaceChildren();iconTitle.hidden=iconBank.hidden=displayOptions.length<2;");
 edit("for(const [id,v] of options){const b=btn('',()=>{if(archiveBusy())return;cfg.icon=id;markIcons();commit();drawPreview();},'minor');b.dataset.icon83=id;b.setAttribute('aria-label',v.name);",
      "for(const [id,v] of displayOptions){const isLegacy=!!(currentLegacy&&id===currentLegacy[0]);const label=isLegacy?v.name+'（当前使用）':v.name;const b=btn('',()=>{if(archiveBusy())return;cfg.icon=id;if(currentLegacy&&!isLegacy){syncIcons();[...iconBank.children].find(button=>button.dataset.icon83===id)?.focus();}else markIcons();commit();drawPreview();},'minor');b.dataset.icon83=id;if(isLegacy)b.dataset.legacy83='true';b.setAttribute('aria-label',label);");
 edit("b.append(c,el('span','',v.name));iconBank.append(b);",
      "b.append(c,el('span','',label));iconBank.append(b);");
 edit("function choose(key){\n  if(archiveBusy())return;const next=switchStamp83(chosen,key,cfg);",
      "function choose(key,icon){\n  if(archiveBusy())return;const next=switchStamp83(chosen,key,cfg,icon);");
 edit("const allEntries=Object.entries(TRAVEL_STAMPS64).filter(([k])=>!MERGED68[k]);",
      "const allEntries=Object.entries(TRAVEL_STAMPS64).filter(([k])=>!MERGED68[k]);\n const variantEntries=Object.entries(EXTRA_FOR68).flatMap(([parent,ids])=>ids.filter(id=>EXTRA_ICONS68[id]&&TRAVEL_STAMPS64[parent]).map(id=>[parent,{...EXTRA_ICONS68[id],en:TRAVEL_STAMPS64[parent].en,group:TRAVEL_STAMPS64[parent].group,subgroup:TRAVEL_STAMPS64[parent].subgroup,aliases:[TRAVEL_STAMPS64[parent].name,EXTRA_ICONS68[id].name,sceneGroupFor.get(parent)||''].filter(Boolean).join(' '),familyKey:parent,iconKey:id}]));\n const allSearchEntries=[...allEntries,...variantEntries];");
 edit("if(searching)entries=searchStampEntries84(allEntries,q);",
      "if(searching)entries=searchStampEntries84(allSearchEntries,q);");
 edit("results.replaceChildren();for(const [key,v] of entries){const b=btn('',()=>choose(key),'minor');b.dataset.stamp65=key;b.setAttribute('aria-label',v.name);b.setAttribute('aria-pressed',String(key===chosen));",
      "results.replaceChildren();for(const [key,v] of entries){const iconKey=v.iconKey||'';const b=btn('',()=>choose(key,searching?iconKey:undefined),'minor');b.dataset.stamp65=key;if(iconKey)b.dataset.icon65=iconKey;const active=iconKey?(key===chosen&&cfg.icon===iconKey):(key===chosen&&(!cfg.icon||cfg.icon===chosen));b.setAttribute('aria-label',v.name);b.setAttribute('aria-pressed',String(active));");
 return s.replaceAll('请保存完整项目包','请使用「备份到文件」')
  .replaceAll('请先保存当前项目','请先备份当前编辑')
  .replaceAll('关闭应用前请保存完整项目','关闭应用前请保存草稿或备份到文件')
  .replaceAll('请保存完整项目','请改用「备份到文件」').replaceAll('请使用完整项目保存','请改用「备份到文件」');
};
