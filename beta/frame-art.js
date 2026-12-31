// Local assets only. A project stores an allowlisted key, never a URL or image bytes.
const artKeys27=__FRAME_KEYS__;
const artCache27=new Map();
function artName27(key){
 if(key==='ride')return '去撒野！ · 米色';
 if(key==='click')return '新年开拍！ · 米色';
 return (key.startsWith('wish')?'新年快乐':'快乐万岁')+' · '+(key.endsWith('-red')?'红框':'无框');
}
function artURL27(key){return './frames-2027/'+key+'.webp';}
function artFilm27(r,f){
 // Only the image opening changes. Packing, trim and calibration use the same physical card.
 if(!r?.artFrame||r.artInset)return f;
 return {...f,photoX:0,photoY:0,imgW:f.w,imgH:f.h};
}
function loadArt27(key,retry=false){
 if(!artKeys27.includes(key))return null;
 const cached=artCache27.get(key);
 if(cached&&!(retry&&cached.failed))return cached;
 const entry={image:null,failed:false};
 artCache27.set(key,entry);
 entry.ready=new Promise(resolve=>{
  const image=new Image();
  const finish=ok=>{
   entry.image=ok?image:null;
   entry.failed=!ok;
   resolve(entry.image);
  };
  image.onload=()=>finish(image.naturalWidth===1024&&image.naturalHeight===1536);
  image.onerror=()=>finish(false);
  image.src=artURL27(key);
 });
 entry.ready.then(()=>{
  if(artCache27.get(key)!==entry||!records.some(r=>r.img&&r.artFrame===key))return;
  if(!exportInProgress)draw();
  if(entry.failed)msg(artName27(key)+'加载失败，请联网后在「相框」中重试。');
 });
 return entry;
}
async function preparePrintAssets27(list){
 const keys=new Set(list.filter(r=>r?.img&&r.artFrame).map(r=>r.artFrame));
 await Promise.all([prepareFonts72(list),...Array.from(keys,async key=>{
  if(!await loadArt27(key,true)?.ready)throw Error('跨年相框未加载，请联网后重试，或移除该相框。');
 })]);
}
function drawArt27(r,ph,mode){
 const key=r.artFrame;
 if(!key)return;
 const image=loadArt27(key)?.image;
 if(!image)return; // Preview will redraw on load. Exports await preparePrintAssets27.
 // Follow automatic sheet rotation only. Crop, flip and color changes belong to the photograph.
 const angle=r.autoRotate?effectivePhotoRotation(r,ph.w,ph.h,mode):0;
 const quarter=angle%180!==0,w=PX(quarter?ph.h:ph.w),h=PX(quarter?ph.w:ph.h);
 ctx.save();
 try{
  ctx.translate(PX(ph.x+ph.w/2),PX(ph.y+ph.h/2));
  ctx.rotate(angle*Math.PI/180);
  ctx.translate(-w/2,-h/2);
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  fitArt27(ctx,image,key,w,h);
 }finally{ctx.restore();}
}
// Both cream designs have continuous lettering across the entire footer.
// On wider paper keep each header and footer intact, extending the paper
// behind them and moving the narrow side illustrations to the new edges.
function wideCream27(g,image,key,w,h){
 const ride=key==='ride';
 const [rail,top,bottom,trim]=ride?[85,167,1130,12]:[71,176,1203,8];
 const scale=h/1536, width=w/scale, offset=(width-1024)/2;
 g.save();
 g.scale(scale,scale);
 g.fillStyle=ride?'#feebbe':'#feefc7';
 g.fillRect(0,0,width,top);
 g.fillRect(0,bottom,width,1536-bottom);
 g.fillRect(0,top-1,rail,bottom-top+2);
 g.fillRect(width-rail,top-1,rail,bottom-top+2);
 // Leave the corner tape with its illustration, not duplicated on the rail.
 const side=(x,dx,y,end)=>g.drawImage(image,x,y,rail,end-y,dx,y,rail,end-y);
 side(0,0,ride?top:225,ride?1180:1200);
 side(1024-rail,width-rail,ride?250:230,ride?bottom:1200);
 g.translate(offset,0);
 const piece=(x,y,r,b)=>g.drawImage(image,x,y,r-x,b-y,x,y,r-x,b-y);
 piece(trim,trim,1024-trim,top);
 piece(ride?55:trim,bottom,1024-trim,ride?1180:1536-trim);
 if(ride)piece(trim,1180,1024-trim,1536-trim);
 if(ride)piece(747,1100,900,bottom);
 // Trace the small tape overhang past the top of the transparent window.
 g.save();
 g.beginPath();
 const tape=ride?[[838,167],[1002,167],[981,244],[838,184]]:
                  [[54,176],[162,176],[162,183],[87,219]];
 for(const [x,y] of tape)g.lineTo(x,y);
 g.closePath();g.clip();
 piece(0,top,1024,250);
 g.restore();
 if(!ride){
  // The last firework trail arcs just below the header.
  g.save();
  g.beginPath();
  g.moveTo(966,top);g.lineTo(974,top);
  g.quadraticCurveTo(985,198,980,226);
  g.lineTo(976,226);g.quadraticCurveTo(976,198,966,top);
  g.clip();piece(964,top,985,227);
  g.restore();
 }
 g.translate(-offset,0);
 g.strokeStyle=ride?'#d74222':'#cf331b';
 g.lineWidth=3.5;
 const inset=ride?7:5;
 g.strokeRect(inset,inset,width-2*inset,1536-2*inset);
 g.restore();
}
function fitArt27(g,image,key,w,h){
 // Mini / ZINK. Keep every stroke and all four edges.
 if(w<=h*.76){g.drawImage(image,0,0,w,h);return;}
 if(key==='ride'||key==='click')return wideCream27(g,image,key,w,h);
 // Wider prints need more empty space, not stretched lettering. Split through
 // transparent gaps in these four 1024 x 1536 designs. Anchor the two groups
 // diagonally, extending only the plain edge paint on the bordered pair.
 const wish=key.startsWith('wish'),rim=key.endsWith('-red');
 const mid=wish?690:820,cut=wish?950:487,edge=rim?(wish?38:34):0;
 const sx=.74*h/1024,sy=h/1536,extra=w-1024*sx;
 const piece=(x,y,sw,sh,offset)=>g.drawImage(image,x,y,sw,sh,x*sx+offset,y*sy,sw*sx,sh*sy);
 piece(0,0,cut,mid,0);
 piece(cut,0,1024-cut,mid,extra);
 // Keep the vertical edge of the red wash out of the clear center.
 const margin=rim?48:0;
 piece(margin,mid,1024-margin,1152-mid,extra);
 piece(edge,1152,1024-edge,384,extra);
 if(rim){
  // Bridge the three plain rails with paint. Scaling narrow source strips
  // across a large gap leaves seams on canvases that use mipmaps.
  const t=(edge-2)*sy;
  g.fillStyle=wish?'#e00202':'#e50202';
  g.fillRect(cut*sx-1,0,extra+2,t);
  g.fillRect(0,mid*sy-1,(edge-2)*sx,h-mid*sy+1);
  g.fillRect(0,h-t,extra+edge*sx+1,t);
 }
}
function initArt27(n,panel){
 const group=n('section','art27'),row=n('div','artHead27'),bank=n('div','artBank27');
 const heading=n('h3','','2027 跨年'),remove=n('button','minor','移除');
 const option=n('label','artInset27'),inset=n('input'),notice=n('p','filmNote');
 const choices=[];
 let owner=null;
 group.setAttribute('aria-label',heading.textContent);
 notice.setAttribute('role','status');
 remove.type='button';remove.setAttribute('aria-label','移除跨年相框');
 inset.type='checkbox';option.append(inset,n('span','','保留相纸留白、日期与印戳'));
 row.append(heading,remove);group.append(row,bank,option,notice);
 panel.append(group);
 function apply(key,keep){
  if(!owner?.img||owner!==selectedPreviewRecord||!records.includes(owner)||archiveBusy())return;
  closeHistoryGroup82();
  owner.artFrame=key;owner.artInset=!!key&&keep;
  if(key)loadArt27(key,true);
  draw();
 }
 remove.onclick=()=>apply('',false);
 inset.onchange=()=>{if(owner?.artFrame)apply(owner.artFrame,inset.checked);};
 for(const key of artKeys27){
  const b=n('button','artChoice27'),img=n('img'),[name,style]=artName27(key).split(' · ');
  b.type='button';b.dataset.art27=key;b.setAttribute('aria-label',artName27(key));
  img.alt='';img.width=56;img.height=84;
  b.append(img,n('span','',name),n('small','',style));
  b.onclick=()=>{
   if(!img.naturalWidth)img.src=artURL27(key);
   apply(key,owner?.artInset);
  };
  bank.append(b);choices.push({b,img,key});
 }
 return function syncArt27(record,busy){
  owner=record;
  if(!record)return;
  const active=record.artFrame,entry=active&&loadArt27(active);
  for(const {b,img,key} of choices){
   if(!img.getAttribute('src'))img.src=artURL27(key);
   b.setAttribute('aria-pressed',String(active===key));b.disabled=busy;
  }
  remove.hidden=!active;remove.disabled=busy;
  option.hidden=!active||sizeKeyOf(record)==='zink20';
  inset.checked=!!record.artInset;inset.disabled=busy;
  notice.textContent=entry?.failed?'加载失败，请联网后轻点当前款式重试。':
   entry&&!entry.image?'正在加载相框…':'';
  notice.hidden=!notice.textContent;
 };
}
