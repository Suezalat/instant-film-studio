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
 return s.replaceAll('请保存完整项目包','请使用「备份到文件」')
  .replaceAll('请先保存当前项目','请先备份当前编辑')
  .replaceAll('关闭应用前请保存完整项目','关闭应用前请保存草稿或备份到文件')
  .replaceAll('请保存完整项目','请改用「备份到文件」').replaceAll('请使用完整项目保存','请改用「备份到文件」');
};
