function sourcePhotoDirection(rec){const w=rec?.img?.naturalWidth||0,h=rec?.img?.naturalHeight||0;if(!w||!h)return 'unknown';return w/h>1.03?'landscape':h/w>1.03?'portrait':'square';}
function effectivePhotoRotation(rec,w,h,mode){
 const manual=((Number(rec?.rotate)||0)%360+360)%360;if(!rec?.autoRotate||!rec.img)return manual;
 const source=sourcePhotoDirection(rec),target=mode|| (w>h?'landscape':h>w?'portrait':'square');
 // The physical band turns counterclockwise on a rotated print. A Wide
 // frame starts in landscape, so its rotation must be the reverse of Mini.
 const wide=filmOf(rec).native==='landscape';
 if(source==='portrait'&&target==='landscape')return wide?90:270;
 if(source==='landscape'&&target==='portrait')return wide?270:90;
 return 0;
}
function coverImage(rec,x,y,w,h,mode){
 const rotation=effectivePhotoRotation(rec,w,h,mode);if(rotation!==rec.rotate)rec={...rec,rotate:rotation};
 const img=rec.img,nw=img?.naturalWidth||0,nh=img?.naturalHeight||0;
 if(!nw||!nh)return false;
 const lut=findLut(rec.lutId),p=rec.adjustments||cleanGrade();
 const crop=gradeColorActive(p)||printTone(rec)?gradeCropCanvas(rec,w,h,p,lut):
  lut&&(rec.lutStrength??100)>0?cropLutCanvas(rec,w,h,lut):null;
 if(crop){
  ctx.save();
  try{
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.filter=filmFilter(rec);
   ctx.drawImage(crop,PX(x),PX(y),PX(w),PX(h));
  }finally{ctx.restore();crop.width=crop.height=1;}
  filmAtmosphere(rec,x,y,w,h);
  return true;
 }
 const deg=((Number(rec.rotate)||0)%360+360)%360,quarter=deg===90||deg===270;
 const bw=quarter?nh:nw,bh=quarter?nw:nh;
 const scale=Math.max(PX(w)/bw,PX(h)/bh)*rec.zoom;
 const sw=bw*scale,sh=bh*scale;
 const offsetX=-(sw-PX(w))*rec.dx/2,offsetY=-(sh-PX(h))*rec.dy/2;
 ctx.save();ctx.beginPath();ctx.rect(PX(x),PX(y),PX(w),PX(h));ctx.clip();
 ctx.translate(PX(x)+PX(w)/2+offsetX,PX(y)+PX(h)/2+offsetY);
 // Flip in final viewing coordinates, *after* orientation is set. Text/borders are drawn outside this context.
 ctx.scale(rec.flipH?-1:1,rec.flipV?-1:1);
 if(deg)ctx.rotate(deg*Math.PI/180);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.filter=filmFilter(rec);
 ctx.drawImage(img,-nw*scale/2,-nh*scale/2,nw*scale,nh*scale);
 ctx.filter='none';
 ctx.restore();
 filmAtmosphere(rec,x,y,w,h);
 return true;
}
function drawPlaceholder(i,x,y,w,h){ ctx.save(); ctx.fillStyle='#eceae5'; ctx.fillRect(PX(x),PX(y),PX(w),PX(h)); ctx.strokeStyle='#d6d2c9'; ctx.lineWidth=1.1; ctx.strokeRect(PX(x),PX(y),PX(w),PX(h)); ctx.fillStyle='#a7a099'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`${PX(2.2)}px sans-serif`; ctx.fillText(`PHOTO ${String(i+1).padStart(2,'0')}`,PX(x+w/2),PX(y+h/2-1.2)); ctx.font=`${PX(1.55)}px sans-serif`; ctx.fillText(`${dimStr(w)} × ${dimStr(h)} mm`,PX(x+w/2),PX(y+h/2+2.4)); ctx.restore(); }
function textClip(t,limit,font){ ctx.save(); ctx.font=font; let s=String(t||'').trim(); if(!s) s='—'; while(s.length>2 && ctx.measureText(s).width>limit) s=s.slice(0,-2)+'…'; ctx.restore(); return s; }

function styleSecondLine(rec,style){
 if(rec?.captionMode==='none') return '';
 const caption=printableCaption(rec)||'';
 if(style==='dateonly') return '';
 if(style==='archive') return caption||'ARCHIVE';
 if(style==='cinema') return caption||'SCENE';
 if(style==='label') return caption||'LABEL';
 return caption||'MEMORY';
}
function cleanFrameTitle103(value){return typeof value==='string'?value.replace(/[\r\n\t]/g,' ').slice(0,64):null;}
function styleHeaderText(rec,style){
 if(style==='dateonly')return '';
 const custom=cleanFrameTitle103(rec?.frameTitle);
 if(custom!==null)return custom.trim();
 return ({archive:'PHOTO ARCHIVE',darkroom:'DARKROOM NOTE',cinema:'FRAME',diary:'my little note',label:'WORK LABEL'})[style]||'';
}
// Shared millimetre-space layout for every metadata band. Rows are measured by ink bounds.
// Measure at a fixed em so thumbnails, preview and export choose the same line breaks.
const graphemeSegmenter=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
function bandTextWidth(text,t,size,role){
 if(!text)return 0;
 ctx.save();ctx.font=typeCss73(t,role,100,text);
 const width=ctx.measureText(text).width*size/100;
 ctx.restore();return width;
}
function bandLines(text,t,size,role,w,maxLines=3){
 const width=bandTextWidth(text,t,size,role);
 if(width<=w*1.04||!text||w<=0)return [text];
 const glyphs=graphemeSegmenter?Array.from(graphemeSegmenter.segment(text),x=>x.segment):Array.from(text);
 const count=Math.min(glyphs.length,maxLines,Math.ceil(width/w)),lines=[];
 let start=0;
 for(let left=count;left>1;left--){
  const target=bandTextWidth(glyphs.slice(start).join(''),t,size,role)/left;
  let best=Infinity,at=start+1;
  for(let i=start+1;i<=glyphs.length-left+1;i++){
   const s=glyphs.slice(start,i).join('');
   const measured=bandTextWidth(s,t,size,role);
   let cost=Math.abs(measured-target)+Math.max(0,measured-w)*.6;
   if(/[A-Za-z0-9]$/.test(s)&&/^[A-Za-z0-9]/.test(glyphs[i]))cost+=size*1.7;
   if(/[（《「“(]$/.test(s)||/^[，。！？、：；）》」”.,!?)]/.test(glyphs[i]))cost+=size*2;
   if(cost<best){best=cost;at=i;}
   if(measured>target+3*size)break;
  }
  lines.push(glyphs.slice(start,at).join('').trim());start=at;
 }
 lines.push(glyphs.slice(start).join('').trim());
 return lines.filter(Boolean);
}
function stampPlan(f,rec,style,t,inner,room){
 const v=TRAVEL_STAMPS64[rec?.numberReplacement];
 if(!v)return null;
 const mark=stampValue66(v,rec.stamp66,true,rec,style);
 const title=mark.title,sub=mark.layout==='standard'?mark.subtitle:'';
 const hasText=!!(title||sub),maxW=Math.min(26,inner*.45),icon=Math.min(5.2,room*.65,maxW*.36);
 const leftInset=.8,rightInset=.8,textGap=.85;
 const padding=icon+leftInset+rightInset+textGap;
 const items=[];
 if(title)items.push({text:title,role:'main',size:2.05*mark.fontScale});
 if(sub)items.push({text:sub,role:title?'sub':'main',size:(title?1.5:1.9)*mark.fontScale});
 const desired=Math.max(2,...items.map(e=>bandTextWidth(e.text,t,e.size,e.role)));
 const w=hasText?Math.min(maxW,padding+desired+.45):icon+1.9;
 const rows=items.flatMap(e=>{
  const lines=bandLines(e.text,t,e.size,e.role,w-padding,3);
  const widest=Math.max(...lines.map(line=>bandTextWidth(line,t,e.size,e.role)));
  const size=widest>w-padding?e.size*(w-padding)/widest:e.size;
  return lines.map(text=>({...e,text,size}));
 });
 const textH=rows.reduce((n,e)=>n+e.size*1.28,0);
 return {mark,w,icon,leftInset,rightInset,textGap,rows,hasText,textH};
}
// Retain only the most recent physical layout per photo. Sliders and batch
// preflight can reuse it without measuring every glyph of every page again.
const lastBandLayout=new WeakMap();
function bandSignature(f,rec,style,hasStamp){
 return JSON.stringify([bandFontRevision,f.w,f.h,f.photoX,f.photoY,f.imgH,style,rec?.fontStyle,
  rec?.frameTitle,rec?.date,rec?.captionMode,styleSecondLine(rec,style),
  hasStamp?rec?.numberReplacement:null,hasStamp?rec?.stamp66:null]);
}
function frameRows103(f,rec,style,hasStamp){
 if(!rec)return measureBand(f,rec,style,hasStamp);
 const key=bandSignature(f,rec,style,hasStamp),hit=lastBandLayout.get(rec);
 if(hit?.key===key)return hit.layout;
 const layout=measureBand(f,rec,style,hasStamp);
 lastBandLayout.set(rec,{key,layout});
 return layout;
}
// Advisory threshold in millimetres of nominal type size, never an export limit.
function smallBandTool(layout){
 if(layout.stamp.rows?.some(row=>row.size*layout.stamp.textScale<1.25))return 'stamp';
 return layout.rows.some(row=>row.size<1.25)?'text':null;
}
function measureBand(f,rec,style,hasStamp){
 const base=f.photoY+f.imgH,A=Math.max(0,f.h-base),pad=Math.max(3,f.photoX);
 const inset=style==='label'?1.4:0;
 const x=pad+inset+(style==='archive'?2:0),right=f.w-pad-inset,inner=Math.max(0,right-x);
 const top=base+Math.min(A*.18,style==='label'?3:style==='darkroom'?2.5:1.5);
 const bottom=base+A-Math.min(A*.13,style==='label'?2.8:1.5),room=Math.max(0,bottom-top);
 const t=frameType73(rec,style);
 const plan=hasStamp?stampPlan(f,rec,style,t,inner,room):null;
 const stampW=plan?.w||0,gap=plan?Math.min(2,inner*.055):0,w=Math.max(0,inner-stampW-gap);
 const header=styleHeaderText(rec,style),date=String(rec?.date||'----.--.--'),sub=styleSecondLine(rec,style);
 const centered=['cinema','diary','minimal','label','dateonly'].includes(style);
 const focus=centered&&!!sub,main=f.w<60?2.3:2.55,entries=[];
 const add=(text,size,role,ink,wrap=true)=>{
  const lines=wrap?bandLines(text,t,size,role,w):[text];
  // Keep all lines of the same field at one type size.
  const longest=Math.max(...lines.map(line=>bandTextWidth(line,t,size,role)));
  const fitted=longest>w?size*w/longest:size;
  for(const [i,line] of lines.entries())entries.push({text:line,size:fitted,role,ink,gap:i ? .14 : .62});
 };
 if(header)add(header,style==='classic'?1.35:1.55,'sub','accent');
 if(focus)add(sub,style==='diary'?2.68:style==='minimal'?2.5:2.32,'main','main');
 add(date,focus?1.62:main,focus?'sub':'main',focus?'soft':'main',false);
 if(!centered&&sub)add(sub,style==='classic'?1.55:1.72,'sub','soft');
 const ideal=entries.reduce((n,r,i)=>n+r.size*1.28+(i?r.gap:0),0);
 const k=Math.min(1,room/Math.max(.01,ideal)),blockH=ideal*k;
 let y=top+(room-blockH)/2;
 const rows=entries.map((r,i)=>{
  if(i)y+=r.gap*k;
  const h=r.size*1.28*k,v={...r,x,y,w,h,size:r.size*k,align:plan?'left':centered?'center':'left'};
  y+=h;return v;
 });
 const stampH=plan?Math.min(room,Math.max(plan.textH+1.6,plan.icon+1.5,Math.min(blockH,9.5))):0;
 return {base,A,pad,top,bottom,rows,t,stamp:{...plan,textScale:plan?.textH?Math.min(1,(stampH-1.35)/plan.textH):1,x:right-stampW,y:top+(room-stampH)/2,w:stampW,h:stampH}};
}
function drawAlignedText103(c,text,box,unit,t,ink){
 if(!text||box.w<=0||box.h<=0||box.size<=0)return;
 c.save();c.fillStyle=ink;c.textAlign='left';c.textBaseline='alphabetic';
 let px=box.size*unit;const measure=()=>{c.font=typeCss73(t,box.role,px,text);const m=c.measureText(text);return {left:Number.isFinite(m.actualBoundingBoxLeft)?m.actualBoundingBoxLeft:0,right:Number.isFinite(m.actualBoundingBoxRight)?m.actualBoundingBoxRight:m.width,asc:Number.isFinite(m.actualBoundingBoxAscent)?m.actualBoundingBoxAscent:px*.8,desc:Number.isFinite(m.actualBoundingBoxDescent)?m.actualBoundingBoxDescent:px*.2};};
 let m=measure();const fit=Math.min(1,box.w*unit/Math.max(.01,m.left+m.right),box.h*unit/Math.max(.01,m.asc+m.desc));if(fit<1){px*=fit*.995;m=measure();}
 const width=m.left+m.right,x=box.x*unit+m.left+(box.align==='center'?Math.max(0,(box.w*unit-width)/2):0),y=box.y*unit+(box.h*unit-m.asc-m.desc)/2+m.asc;
 c.fillText(text,x,y);c.restore();
}
function drawBottomStyleNative(f,rec,style,x,y,native){
 if(f.photoY+f.imgH>=f.h-.05)return;
 if(rec?.img)fontTasks72(resolveStampFont71(cleanStamp66(rec.stamp66),rec,style,true),fontText72(rec));
 const travel=TRAVEL_STAMPS64[rec?.numberReplacement],L=frameRows103(f,rec,style,!!travel),pal=borderPalette(rec),unit=PX(1),t=L.t,main=style==='cinema'?'#f8f3ee':pal.text,soft=style==='cinema'?'#e9e3da':pal.muted,accent=style==='cinema'?soft:pal.accent;
 ctx.save();
 if(native)ctx.translate(PX(x),PX(y));else{ctx.translate(PX(x),PX(y+f.w));ctx.rotate(-Math.PI/2);}
 ctx.beginPath();ctx.rect(0,PX(L.base),PX(f.w),PX(L.A));ctx.clip();
 if(style==='cinema'){ctx.fillStyle=pal.dark?'#121215':'#252326';ctx.fillRect(0,PX(L.base),PX(f.w),PX(L.A));}
 if(style==='archive'){
  ctx.fillStyle=pal.accent;ctx.fillRect(PX(L.pad),PX(L.top+.65),PX(.68),PX(L.bottom-L.top-1.3));
 }
 if(style==='darkroom'){ctx.strokeStyle=pal.accent;ctx.lineWidth=PX(.09);ctx.beginPath();ctx.moveTo(PX(L.pad),PX(L.base+Math.min(1.25,L.A*.1)));ctx.lineTo(PX(f.w-L.pad),PX(L.base+Math.min(1.25,L.A*.1)));ctx.stroke();}
 if(style==='label'){const margin=Math.min(1.6,L.A*.1);ctx.strokeStyle=pal.accent;ctx.lineWidth=PX(.10);ctx.strokeRect(PX(L.pad),PX(L.base+margin),PX(f.w-2*L.pad),PX(L.A-2*margin));}
 for(const row of L.rows)drawAlignedText103(ctx,row.text,row,unit,t,row.ink==='accent'?accent:row.ink==='soft'?soft:main);
 if(L.stamp.mark&&L.stamp.w>2&&L.stamp.h>1)drawFrameStamp73(ctx,L.stamp.mark,L.stamp,t,unit,main,soft);
 ctx.restore();
 return L;
}
function drawFrame(card,rec,i,cardMode){
 const f=filmOf(rec?.file?rec:null), x=card.x, y=card.y, native=(cardMode===f.native), styleKey=currentFrameStyle(rec).name? (rec?.frameStyle||'classic'):'classic';
 const palette=borderPalette(rec); ctx.fillStyle=palette.fill; ctx.fillRect(PX(x),PX(y),PX(card.w),PX(card.h));
 const ph = native ? {x:x+f.photoX,y:y+f.photoY,w:f.imgW,h:f.imgH} : {x:x+f.photoY,y:y+f.w-f.photoX-f.imgW,w:f.imgH,h:f.imgW};
 if(!rec || !rec.img) drawPlaceholder(i,ph.x,ph.y,ph.w,ph.h); else coverImage(rec,ph.x,ph.y,ph.w,ph.h,cardMode);
 // Preserve full-bleed photo area: borderless paper has no physical metadata band.
 if(f.photoY+f.imgH>=f.h-.05)return;
 drawBottomStyleNative(f,rec,styleKey,x,y,native);
 ctx.strokeStyle=palette.line; ctx.lineWidth=.68*renderPpi/300; ctx.strokeRect(PX(ph.x),PX(ph.y),PX(ph.w),PX(ph.h));
}
function buildCornerOnlyCutGuides(cards,bounds){
 const groups=new Map(),eps=1e-6,guard=.25;
 for(const c of cards)for(const vertical of [true,false]){
  const p=vertical?c.x:c.y,w=vertical?c.w:c.h,start=vertical?c.y:c.x,end=start+(vertical?c.h:c.w);
  const min=vertical?bounds.top:bounds.left,max=vertical?bounds.bottom:bounds.right;
  for(const pos of [p,p+w])for(const dir of [-1,1]){
   const origin=dir<0?start:end;
   let lo=dir<0?min:origin+guard,hi=dir<0?origin-guard:max;
   for(const n of cards){
    if(n===c)continue;
    const q=vertical?n.x:n.y,extent=vertical?n.w:n.h;
    if(pos<q-guard||pos>q+extent+guard)continue;
    const a=vertical?n.y:n.x,b=a+(vertical?n.h:n.w);
    // Stop at the first other finished card, including its edge and white border.
    if(dir<0&&a<origin+eps)lo=Math.max(lo,b+guard);
    if(dir>0&&b>origin-eps)hi=Math.min(hi,a-guard);
   }
   if(hi<=lo+eps)continue;
   const key=(vertical?'v':'h')+pos.toFixed(6);
   if(!groups.has(key))groups.set(key,{vertical,pos,intervals:[]});
   groups.get(key).intervals.push([lo,hi]);
  }
 }
 const lines=[];
 for(const {vertical,pos,intervals} of groups.values()){
  intervals.sort((a,b)=>a[0]-b[0]);
  let [lo,hi]=intervals[0];
  for(let i=1;i<intervals.length;i++){
   const [a,b]=intervals[i];
   if(a<=hi+eps)hi=Math.max(hi,b);
   else{lines.push({vertical,pos,lo,hi});lo=a;hi=b;}
  }
  lines.push({vertical,pos,lo,hi});
 }
 return lines;
}
// The corner extensions alone can be lost in the printer's unprintable margin.
// Keep the stroke on the waste side, with a subpixel guard against antialiasing
// into a finished card even with feed rotation and scaling applied.
// Draw one edge at a time so a short dash never turns a corner into the frame.
function drawTrimEdges(cards,ink){
 const offset=ink/2+.8/PX(1);
 ctx.save();
 ctx.strokeStyle='#706c68';ctx.lineWidth=PX(ink);ctx.lineCap='butt';
 ctx.setLineDash([PX(3),PX(1.5)]);
 function edge(x,y,dx,dy){
  ctx.beginPath();ctx.moveTo(PX(x),PX(y));ctx.lineTo(PX(x+dx),PX(y+dy));ctx.stroke();
 }
 for(const {x,y,w,h} of cards){
  edge(x-offset,y,0,h);edge(x+w+offset,y,0,h);
  edge(x,y-offset,w,0);edge(x,y+h+offset,w,0);
 }
 ctx.restore();
}
function drawFullSheetCutGuides(all,ink=.20){
 // Inverse-map the physical paper corners so compensated/rotated lines still reach its edges.
 const inv=ctx.getTransform().inverse(),unit=PX(1);
 const corners=[[0,0],[cv.width,0],[0,cv.height],[cv.width,cv.height]].map(([x,y])=>[(inv.a*x+inv.c*y+inv.e)/unit,(inv.b*x+inv.d*y+inv.f)/unit]);
 const bounds={left:Math.min(...corners.map(p=>p[0]))-1,right:Math.max(...corners.map(p=>p[0]))+1,top:Math.min(...corners.map(p=>p[1]))-1,bottom:Math.max(...corners.map(p=>p[1]))+1};
 ctx.save();ctx.strokeStyle='#4d4947';ctx.lineWidth=PX(ink);ctx.lineCap='butt';ctx.setLineDash([PX(2),PX(1)]);
 for(const {vertical,pos,lo,hi} of buildCornerOnlyCutGuides(all,bounds)){
  // A short segment between cards can fall completely inside the 1 mm dash gap.
  // Keep any run that already has ink in phase with the rest of the paper.
  const phase=((lo%3)+3)%3;
  const entirelyInGap=phase>=2 && phase+(hi-lo)<=3+1e-7;
  ctx.lineDashOffset=PX(entirelyInGap?0:phase);
  ctx.beginPath();
  if(vertical){ctx.moveTo(PX(pos),PX(lo));ctx.lineTo(PX(pos),PX(hi));}
  else{ctx.moveTo(PX(lo),PX(pos));ctx.lineTo(PX(hi),PX(pos));}
  ctx.stroke();
 }
 ctx.restore();
}
function cleanSheetPreview(){
 return typeof previewWithoutGuides!=='undefined'&&previewWithoutGuides;
}
function renderCanvas(printOnly=false,n=pageIndex,applyCal=true){
 const L=currentLayout;if(!L)return;
 cv.width=Math.round(PX(L.PW));cv.height=Math.round(PX(L.PH));
 ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
 const visible=[],cards=centeredCardsForPage(n),rs=pageRecords(n),hasPhotos=rs.some(r=>r?.file);
 ctx.save();
 if(applyCal){
  const s=Math.max(.95,Math.min(1.05,Number(calibration.scale)||1));
  ctx.translate(PX(calibration.dx),PX(calibration.dy));
  ctx.translate(PX(L.PW/2),PX(L.PH/2));ctx.rotate((Number(calibration.angle)||0)*Math.PI/180);ctx.scale(s,s);ctx.translate(-PX(L.PW/2),-PX(L.PH/2));
 }
 for(let j=0;j<cards.length;j++){
  const c=cards[j],r=rs[j];if(!c)continue;
  if((printOnly&&!r?.img)||(!printOnly&&hasPhotos&&!r?.file))continue;
  visible.push(c);
 }
 // Paint guides behind the finished cards so no ink is added inside the photo/frame.
 if($('#cropMarks').checked){
  // Slightly heavier preview strokes survive downsampling on small screens.
  const viewport=!printOnly&&cv.closest?.('#viewStage')?.clientWidth;
  const small=viewport>0&&viewport<L.PW/.16;
  drawFullSheetCutGuides(visible,small ? .38 : .20);
  if($('#cropStyle').value==='full')drawTrimEdges(visible,small ? .38 : .16);
 }
 for(let j=0;j<cards.length;j++){
  const c=cards[j],r=rs[j];if(c&&visible.includes(c))drawFrame(c,r,r?records.indexOf(r):j,c.mode);
 }
 if(!printOnly&&selectedPreviewRecord&&!cleanSheetPreview()){const j=rs.indexOf(selectedPreviewRecord),c=cards[j];if(c&&selectedPreviewRecord.img){ctx.save();ctx.strokeStyle='#b77b35';ctx.lineWidth=PX(.45);ctx.setLineDash([PX(1.5),PX(.8)]);ctx.strokeRect(PX(c.x),PX(c.y),PX(c.w),PX(c.h));ctx.restore();}}
 ctx.restore();
 if(!printOnly&&$('#showSafeGuides').checked&&!cleanSheetPreview()){ctx.save();ctx.strokeStyle='#a27643';ctx.lineWidth=1.5;ctx.setLineDash([7,7]);const r=reserveSettings(),a=r.angle*Math.PI/180;const gx=r.border+r.shift+L.PW/2*(1-Math.cos(a))+L.PH/2*Math.sin(a),gy=r.border+r.shift+L.PH/2*(1-Math.cos(a))+L.PW/2*Math.sin(a);if(L.PW>2*gx&&L.PH>2*gy)ctx.strokeRect(PX(gx),PX(gy),PX(L.PW-2*gx),PX(L.PH-2*gy));ctx.restore();}
}
