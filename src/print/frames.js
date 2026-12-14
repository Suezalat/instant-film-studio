// Render only the physical caption area. No placeholder photograph, no second layout engine.
function renderBandSample(canvas,r,width=432){
 const f=film(),base=f.photoY+f.imgH,height=f.h-base;
 canvas.hidden=height<.05||!r?.img;
 if(canvas.hidden)return null;
 const key=JSON.stringify([filmKey,width,r.frameStyle,r.borderColor,r.fontStyle,r.frameTitle,r.date,
  r.numberReplacement,r.stamp66,printableCaption(r),frameType73(r,r.frameStyle).family]);
 if(canvas.bandKey===key)return canvas.bandPlan;
 const oldCtx=ctx,oldPpi=renderPpi;
 canvas.width=width;canvas.height=Math.ceil(height*width/f.w);
 ctx=canvas.getContext('2d');renderPpi=25.4*width/f.w;
 try{
  ctx.fillStyle=borderPalette(r).fill;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const L=drawBottomStyleNative(f,r,r.frameStyle,0,-base,true);
  canvas.bandKey=key;canvas.bandPlan=L;
  return L;
 }finally{ctx=oldCtx;renderPpi=oldPpi;}
}
function bandHint(L,tool,r){
 if(!L)return '无边框相纸不印文字和印戳。可在相框中更换相纸规格。';
 if(tool==='text'&&r.frameStyle==='dateonly')return '纯日期版式不显示标题和纪念文字，切换版式可恢复显示。';
 if(L.rows.some(row=>row.size<1.25)||L.stamp.rows?.some(row=>row.size*L.stamp.textScale<1.25))
  return '部分文字印出来会很小。建议缩短标题或印戳文字，或换用更宽的相纸。';
 return '';
}
function initFrameEditor110(){
 const scroll=$('#workflowScroll'),filmPanel=$('#filmPriority46'),context=scroll?.querySelector('.context76');if(!context||!filmPanel)return;
 const n=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
 const panel=n('section','frameEditor110'),status=n('p','filmNote'),warning=n('p','filmNote'),styleTitle=n('h3','','相框样式（当前照片）'),bank=n('div','frameBank110'),colorTitle=n('h3','','边框颜色（当前照片）'),colors=n('div','colorBank110'),desc=n('p','filmNote'),copy=n('button','minor','复制相框和边框颜色…');panel.id='frameEditor110';panel.hidden=true;status.setAttribute('role','status');warning.setAttribute('role','status');copy.type='button';
 const detailBand=n('div','bandLoupe'),zoom=n('canvas'),advice=n('p','filmNote');
 detailBand.hidden=true;zoom.setAttribute('aria-label','当前成品文字与印戳放大预览');
 advice.setAttribute('role','status');detailBand.append(zoom,advice);
 let bound=null;const buttons=[],colorButtons=[];
 function change(key,value){if(!bound||bound!==selectedPreviewRecord||archiveBusy())return;if(!changeFrame110(records,bound,key,value))return;draw();msg('仅修改当前照片的'+(key==='frameStyle'?'相框样式':'边框颜色')+'。');}
 for(const [key,v] of Object.entries(FRAME_STYLES)){const b=n('button','frameChoice110');b.type='button';b.dataset.frame110=key;const c=n('canvas');
  c.setAttribute('aria-hidden','true');
  b.append(c,n('span','',v.name.replace(/^\d+\s*/,'')));b.onclick=()=>change('frameStyle',key);bank.append(b);buttons.push(b);
 }
 for(const [key,v] of Object.entries(BORDER_COLORS)){const b=n('button','colorChoice110');b.type='button';b.dataset.color110=key;const swatch=n('span','swatch110');swatch.style.background=v.fill;swatch.setAttribute('aria-hidden','true');b.append(swatch,n('span','',v.name));b.onclick=()=>change('borderColor',key);colors.append(b);colorButtons.push(b);}
 const detail=n('details','filmSpec110'),summary=n('summary','','整批相纸规格（独立于相框样式）');detail.append(summary);detail.addEventListener('toggle',()=>{if(detail.open){const inner=filmPanel.querySelector('details');if(inner)inner.open=true;}});panel.append(status,warning,styleTitle,bank,desc,colorTitle,colors,copy,detail);context.after(panel,detailBand);
 // Move the existing specification selector (including its existing event handlers) into the frame panel only while editing.
 const anchor=document.createComment('film specification home');filmPanel.before(anchor);
 function sync(){const active=scroll.dataset.tool76==='frame',src=selectedPreviewRecord,loaded=records.filter(r=>r.img);panel.hidden=!active;if(active&&filmPanel.parentNode!==detail)detail.append(filmPanel);else if(!active&&filmPanel.parentNode===detail)anchor.after(filmPanel);
  const tool=scroll.dataset.tool76;
  detailBand.hidden=!src?.img||!['text','frameText','font','stamp'].includes(tool);
  if(!detailBand.hidden){
   const L=renderBandSample(zoom,src,1080);
   advice.textContent=bandHint(L,tool,src);advice.hidden=!advice.textContent;
  }
  if(!active){bound=null;return;}
  if(bound!==src)detail.open=false;bound=src?.img&&records.includes(src)?src:null;const noBand=film().photoY+film().imgH>=film().h-.05,busy=archiveBusy();
  if(noBand&&panel.firstElementChild!==detail)panel.prepend(detail);
  if(!noBand&&panel.lastElementChild!==detail)panel.append(detail);
  for(const part of [styleTitle,bank,desc,colorTitle,colors])part.hidden=noBand;
  status.textContent=bound?'当前照片 '+(loaded.indexOf(bound)+1)+'/'+loaded.length+' · '+(bound.file?.name||''):'尚未选中照片';warning.hidden=!noBand;warning.textContent=noBand?'当前为无边框相纸，实际成品不显示相框文字或边框。请选择有留白的相纸规格后查看效果。':'';
  desc.textContent=bound?FRAME_STYLES[bound.frameStyle]?.desc||'':'';
  for(const b of buttons){
   const sample=b.querySelector('canvas');
   if(bound)renderBandSample(sample,{...bound,frameStyle:b.dataset.frame110});
   b.disabled=!bound||busy||noBand;b.setAttribute('aria-pressed',String(bound?.frameStyle===b.dataset.frame110));}for(const b of colorButtons){b.disabled=!bound||busy||noBand;b.setAttribute('aria-pressed',String(bound?.borderColor===b.dataset.color110));}copy.hidden=noBand||loaded.length<2;copy.disabled=!bound||busy;
 }
 copy.onclick=()=>{
  if(!archiveBusy()&&bound===selectedPreviewRecord)copyFrameEffects?.();
 };
 const old=renderSharedEditor;renderSharedEditor=function(){old();sync();};new MutationObserver(sync).observe(scroll,{attributes:true,attributeFilter:['data-tool76']});sync();
 const css=n('style');css.textContent="\n #workflowScroll[data-tool76=frame] #frameEditor110{display:block!important}\n #workflowScroll[data-tool76=frame] > .grid{display:none!important}\n #frameEditor110[hidden]{display:none!important}\n #frameEditor110{padding:8px 6px;min-width:0}\n #frameEditor110 h3{font-size:14px;margin:10px 0 6px;color:#ecd9c4}\n #frameEditor110 .frameBank110{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:6px}\n #frameEditor110 .frameChoice110,#frameEditor110 .colorChoice110{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:44px;border:1px solid #4b494d;background:#27292f;color:#eee2d5;border-radius:8px;padding:5px;font-size:12px;white-space:normal}\n #frameEditor110 .frameChoice110 canvas{width:54px;height:72px;object-fit:contain}\n #frameEditor110 button[aria-pressed=true]{border:2px solid #e0c3a6;background:#493a30}\n #frameEditor110 .colorBank110{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:6px}\n #frameEditor110 .swatch110{width:24px;height:24px;border:1px solid #777;border-radius:50%}\n #frameEditor110 .filmSpec110{margin:10px 0;border:1px solid #4b494d;padding:8px;border-radius:8px}\n #frameEditor110 .filmSpec110 summary{cursor:pointer;min-height:40px;display:flex;align-items:center;color:#ecd9c4;font-size:13px}\n #frameEditor110 .filmSpec110 #filmPriority46{display:block!important;margin:6px 0}\n #frameEditor110 .filmNote{overflow-wrap:anywhere}\n #frameEditor110>button{min-height:44px;width:100%;margin-top:10px}\n .photoStrip76 .thumbRemove110{flex:0 0 44px;min-width:44px;min-height:44px;padding:3px;color:#f0c4b5;background:#312524;border-color:#7c5045}\n .photoStrip76.vertical91 .thumbRemove110{top:0;left:auto;flex:0 0 auto;width:100%}\n .photoStrip76 .thumbRemove110[hidden]{display:none!important}\n ";document.head.append(css);
}
initFrameEditor110();
