// V55: print-only color workspace; existing print renderer and geometry unchanged.
function initPrint55(){
 const style55=document.createElement('style');style55.textContent=`.tool54{display:none}.tool54 h3{font-size:14px;margin:12px 0 6px}.tool54 .drow{display:flex;flex-wrap:wrap;gap:6px}.tool54 .drow>*{flex:1 1 110px;min-width:0}.tool54 input[type=range]{width:100%}.tool54 button,#dUndo54,#dRedo54{min-height:42px}.thumbs54{display:grid;grid-template-columns:repeat(auto-fit,minmax(89px,1fr));gap:6px;margin:8px 0}.thumb54{display:flex;flex-direction:column;align-items:center;padding:4px;gap:4px;min-width:0;background:#26282e;border:1px solid #44474b;border-radius:7px;color:#e5ded5;font-size:11px}.thumb54 canvas{width:100%;height:auto;border-radius:4px}.thumb54[aria-pressed=true],.tool54 button[aria-pressed=true]{border-color:#dec0a0;background:#4b3e33}.tool54 label.fieldlabel{margin-top:8px}.tool54 .filmNote{margin:6px 0}.tool54 .select,.tool54 input:not([type=range]):not([type=checkbox]){max-width:100%;font-size:16px}.tool54 .drow select{width:100%}`;document.head.append(style55);
 const range=(id,min,max,step,value,label)=>`<label class="fieldlabel" for="${id}">${label}<output id="${id}V"></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
 const sel=(id,label,opts='')=>`<label class="fieldlabel" for="${id}">${label}</label><select id="${id}" class="select">${opts}</select>`;
 const btn=(id,label)=>`<button type="button" class="minor" id="${id}">${label}</button>`;
 const panel=document.createElement('section');panel.id='pColor55';panel.className='tool54 printColor55';panel.innerHTML=`<div class="drow filmActions">${btn('pCompare54','按住看原图')}${btn('pRecommend54','推荐风格')}${btn('pFav54','收藏')}</div><div class="filmStripHead"><strong id="pLook54"></strong><label class="checkbox"><input type="checkbox" id="pOnlyFav54">仅收藏</label>${btn('pExpand54','展开全部')}</div><div id="pFilmThumbs54" class="thumbs54" role="group" aria-label="选择胶片风格"></div><p id="filmRecipe" class="filmNote"></p>${range('pStrength54',0,100,1,75,'滤镜强度')}${range('pGrain54',0,100,1,18,'胶片颗粒')}<h3>基础调色</h3>${Object.entries(GRADE_FIELDS).map(([k,[label,min,max,step]])=>range('pGrade54-'+k,min,max,step,0,label).replace('id="pGrade54-'+k+'V"','id="pGrade54V-'+k+'"')).join('')}<h3>已导入 LUT</h3>${sel('pLut54','LUT 选择')}${range('pLutStrength54',0,100,1,100,'LUT 强度')}<div class="drow">${btn('pLutImport54','导入 LUT')}${btn('pColorReset54','重置打印色彩')}</div><h3>自定义风格</h3>${sel('pPreset54','本机风格')}<div class="drow">${btn('pPresetSave54','保存当前风格')}${btn('pPresetApply54','套用')}${btn('pPresetDelete54','删除')}</div>`;
 const p=id=>$('#p'+id+'54'),root=$('#flowEdit'),scroll=$('#workflowScroll');root.append(panel);
 const note=document.createElement('p');note.className='filmNote';note.textContent='颗粒随胶片滤镜及其强度生效。个人风格保存在本机。';panel.append(note);
 const batch=document.createElement('button');batch.type='button';batch.id='pApplyAll55';batch.className='primary';batch.textContent='将当前打印色彩应用到全部照片';panel.append(batch);
 const status=document.createElement('p');status.className='filmNote';status.setAttribute('role','status');$('#filmRecipe').after(status);status.classList.add('filmFeedback');const say=s=>status.textContent=s;
 const style=document.createElement('style');style.textContent=`body #workflowScroll[data-step47=color] #flowEdit>:not(h2):not(#pColor55){display:none!important}body #workflowScroll[data-step47=color] #pColor55{display:block!important}#pColor55 .drow{display:flex;flex-wrap:wrap;gap:6px}#pColor55 .drow>*{flex:1 1 110px;min-width:0}#pColor55 button:disabled{opacity:.45}#pApplyAll55{width:100%;margin-top:10px}`;document.head.append(style);
 const active=()=>scroll.dataset.step47==='color';const target=()=>selectedPreviewRecord?.img?selectedPreviewRecord:null;
 const keys=['filmPreset','filmStrength','filmGrain','lutId','lutStrength','adjustments'];const getStyle=r=>clone54(Object.fromEntries(keys.map(k=>[k,r[k]])));const reset={filmPreset:'original',filmStrength:75,filmGrain:18,lutId:'',lutStrength:100};
 let queued=false,thumbUrl=null,thumbSig='',presetSig='',lutSig='',compared=null;
 const oldFrame=drawFrame;drawFrame=function(card,r,i,mode){return oldFrame(card,compared&&r===compared?{...r,...reset,filmStrength:0,filmGrain:0,adjustments:cleanGrade()}:r,i,mode);};
 function compare(on){const r=target();if(!r||archiveBusy()||!active())return;compared=on?r:null;try{draw();}finally{compared=null;}p('Compare').setAttribute('aria-pressed',String(on));}
 const cp=p('Compare');cp.onpointerdown=e=>{if(!target()||archiveBusy())return;cp.setPointerCapture(e.pointerId);compare(true);};cp.onpointerup=cp.onpointercancel=cp.onlostpointercapture=()=>compare(false);cp.onkeydown=e=>{if(e.key===' '&&!e.repeat){e.preventDefault();compare(true);}};cp.onkeyup=e=>{if(e.key===' '){e.preventDefault();compare(false);}};cp.onblur=()=>{if(cp.getAttribute('aria-pressed')==='true')compare(false);};
 function mutate(fn,finish=true){const r=target();if(!r||archiveBusy())return;fn(r);if(finish){buildSlots();gradeSyncControls(true);draw();}else{refresh(false);gradeScheduleDraw();}}
 const strip=p('FilmThumbs'),expand=p('Expand'),title=p('Look');
 expand.setAttribute('aria-controls',strip.id);
 expand.setAttribute('aria-expanded','false');
 function revealActive(){
  const b=strip.querySelector('[aria-pressed=true]');
  if(!b||strip.classList.contains('expandedFilm'))return;
  if(b.offsetLeft<strip.scrollLeft||b.offsetLeft+b.offsetWidth>strip.scrollLeft+strip.clientWidth)
   strip.scrollLeft=Math.max(0,b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2);
 }
 expand.onclick=()=>{
  const open=strip.classList.toggle('expandedFilm');
  expand.textContent=open?'收起':'展开全部';
  expand.setAttribute('aria-expanded',String(open));
  if(!open)revealActive();
 };
 function thumbs(r){
  const only=p('OnlyFav').checked,mode=sharedFrameMode(r);
  const sig=JSON.stringify([sizeKeyOf(r),mode,r.zoom,r.dx,r.dy,r.autoRotate,r.rotate,r.flipH,r.flipV,
   r.filmStrength,r.filmGrain,r.adjustments,r.lutId,r.lutStrength,r.lutId?lutRevision:0,!!findLut(r.lutId),only,only?favorite54:[]]);
  const rebuild=thumbUrl!==r.url||thumbSig!==sig;
  const selected=strip.querySelector('[aria-pressed=true]')?.dataset.look;
  if(rebuild){
   const options=Object.entries(FILM_LOOKS).filter(([k])=>!only||favorite54.includes(k));
   const keys=options.map(([k])=>k).join(',');
   if(strip.dataset.keys!==keys||strip.childElementCount!==options.length){
    strip.replaceChildren();strip.dataset.keys=keys;
    for(const [key,look] of options){
     const b=document.createElement('button');b.type='button';b.className='thumb54';b.dataset.look=key;
     const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');
     const label=document.createElement('span');label.textContent=key==='original'?'无滤镜':look.name;
     b.append(c,label);b.onclick=()=>mutate(x=>{x.filmPreset=key;say('');});
     strip.append(b);
    }
    if(!options.length)strip.textContent='尚无收藏。先选一款滤镜，再点收藏。';
   }
   expand.hidden=options.length<4;
   let sample;
   try{
    if(options.length){
     sample=makeFilmPreview(r,mode);
     for(const b of strip.querySelectorAll('button')){
      const canvas=b.querySelector('canvas');
      sample.paint(canvas,b.dataset.look);canvas.hidden=false;
     }
    }
    thumbUrl=r.url;thumbSig=sig;
   }catch(error){
    for(const c of strip.querySelectorAll('canvas'))c.hidden=true;
    say('缩略图暂时不可用，可点名称查看大图。');
   }finally{if(sample)sample.base.width=sample.base.height=1;}
  }
  for(const b of strip.querySelectorAll('button')){
   b.setAttribute('aria-pressed',String(b.dataset.look===r.filmPreset));
   b.disabled=archiveBusy();
  }
  if(rebuild||selected!==r.filmPreset)revealActive();
 }
 let statusOwner=null;
 function refresh(paint=true){
  if(!active())return;
  const r=target();
  if(statusOwner!==r?.url){say('');statusOwner=r?.url;}
  const look=currentLook(r);
  title.textContent=r?.filmPreset==='original'?'无滤镜':look.name;
  $('#filmRecipe').textContent=!r?'':r.filmPreset==='original'?'保留当前调色与 LUT。左右滑动可换滤镜。':
   !r.filmStrength?'滤镜强度为 0，拖动滑块可显示效果。':look.desc;
  for(const el of panel.querySelectorAll('button,select,input'))el.disabled=!r||archiveBusy();
  if(!r){
   strip.replaceChildren();delete strip.dataset.keys;
   thumbUrl=null;thumbSig='';
   say('请先导入并选择照片。');return;
  }
  for(const [id,k] of [['Strength','filmStrength'],['Grain','filmGrain'],['LutStrength','lutStrength']]){const v=r[k]??reset[k];if(document.activeElement!==p(id))p(id).value=v;$('#p'+id+'54V').textContent=v+'%';}for(const k of Object.keys(GRADE_FIELDS)){const v=r.adjustments?.[k]??0,el=$('#pGrade54-'+k);if(document.activeElement!==el)el.value=v;$('#pGrade54V-'+k).textContent=k==='exposure'?Number(v).toFixed(1):v;}
 const ls=JSON.stringify(loadedLuts.map(x=>[x.id,x.name,x.favorite]));if(lutSig!==ls){lutSig=ls;p('Lut').innerHTML=lutSelectOptions(r.lutId);}p('Lut').value=findLut(r.lutId)?r.lutId:'';if(r.lutId&&!findLut(r.lutId))say('当前风格引用的 LUT 尚未导入，请重新导入或选择其他 LUT。');p('Fav').textContent=favorite54.includes(r.filmPreset)?'已收藏':'收藏';p('Fav').setAttribute('aria-pressed',String(favorite54.includes(r.filmPreset)));const ps=JSON.stringify(presets54);if(ps!==presetSig){presetSig=ps;const value=p('Preset').value;p('Preset').replaceChildren(new Option('选择已保存风格',''),...presets54.map((x,i)=>new Option(x.name,String(i))));p('Preset').value=value;}batch.disabled=archiveBusy()||records.filter(x=>x.img).length<2;if(paint&&!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(active()&&target())thumbs(target());});}}
 for(const [id,k] of [['Strength','filmStrength'],['Grain','filmGrain'],['LutStrength','lutStrength']]){p(id).oninput=e=>mutate(r=>r[k]=Number(e.target.value),false);p(id).onchange=()=>mutate(()=>{});}
 for(const k of Object.keys(GRADE_FIELDS)){const el=$('#pGrade54-'+k);el.oninput=e=>mutate(r=>{r.adjustments=cleanGrade(r.adjustments);r.adjustments[k]=Number(e.target.value);},false);el.onchange=()=>mutate(()=>{});}
 p('Lut').onchange=e=>mutate(r=>r.lutId=e.target.value);p('LutImport').onclick=()=>$('#lutUpload').click();p('ColorReset').onclick=()=>mutate(r=>Object.assign(r,reset,{adjustments:cleanGrade()}));
 p('Recommend').onclick=()=>{
  const r=target();if(!r||archiveBusy())return;
  const [style,strength,why]=recommendFilm(r);
  p('OnlyFav').checked=false;
  mutate(x=>{x.filmPreset=style;x.filmStrength=strength;});
  say(why+'。已套用'+FILM_LOOKS[style].name+' '+strength+'%。');
 };
 p('OnlyFav').onchange=refresh;p('Fav').onclick=()=>{const r=target();if(!r||archiveBusy())return;favorite54=favorite54.includes(r.filmPreset)?favorite54.filter(k=>k!==r.filmPreset):[...favorite54,r.filmPreset];say(persist54()?'收藏已更新':'本机存储不可用，收藏仅本次有效');refresh();};
 p('PresetSave').onclick=()=>{const r=target();if(!r||archiveBusy())return;const name=prompt('风格名称（最多24字）');if(!name?.trim())return;const item={name:name.trim().slice(0,24),style:getStyle(r)};presets54=[item,...presets54.filter(x=>x.name!==item.name)].slice(0,12);const ok=persist54();refresh();p('Preset').value='0';say((ok?'风格已保存至本机':'本机存储不可用，风格仅本次有效')+(r.lutId?'；请收藏所用 LUT 或保存完整项目，防止下次缺失。':''));};
 p('PresetApply').onclick=()=>{const i=p('Preset').value,item=i===''?null:presets54[Number(i)];if(!item)return;if(item.style.lutId&&!findLut(item.style.lutId)){say('风格所需 LUT 未导入，未套用。');return;}mutate(r=>{const v=validateDigital54({...defaults54(r),...item.style},r);for(const k of keys)r[k]=v[k];});say('已套用至当前实体打印照片。');};
 p('PresetDelete').onclick=()=>{if(archiveBusy())return;const i=p('Preset').value;if(i===''||!confirm('删除此本机风格？将不再显示该预设，已编辑照片不受影响。'))return;presets54.splice(Number(i),1);persist54();refresh();p('Preset').value='';};
 batch.onclick=()=>{const r=target(),list=records.filter(x=>x.img);if(!r||archiveBusy()||list.length<2||!confirm(`将当前打印色彩应用到全部 ${list.length} 张照片？保留各自的构图与日期戳。`))return;for(const x of list)if(x!==r)Object.assign(x,getStyle(r));buildSlots();gradeSyncControls(true);draw();say('已统一全部实体打印色彩。');};

 const old=renderSharedEditor;renderSharedEditor=function(){old();refresh();};const oldLibrary=refreshLutLibrary;refreshLutLibrary=function(){oldLibrary();refresh();};new MutationObserver(()=>{if(active()){refresh();}}).observe(scroll,{attributes:true,attributeFilter:['data-step47']});
}
initPrint55();
