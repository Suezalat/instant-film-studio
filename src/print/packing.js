// The print list stays in import order. Each sheet keeps explicit references to its
// records, since a smaller, later photo can fill an opening on an earlier sheet.
const PACK_EPS=1e-6, PACK_EDGE=3.2;
function printItem(r,index,mode){
 const f=filmOf(r),fixed=r.cardOrient==='auto'?null:r.cardOrient;
 const force=['portrait','landscape'].includes(mode)?mode:fixed;
 const preferred=r.autoRotate?sourcePhotoDirection(r):f.native;
 const choices=(force?[force]:['portrait','landscape']).map(side=>({
  ...orientDims(side,f),mode:side,penalty:side===(['portrait','landscape'].includes(preferred)?preferred:f.native)?0:1
 }));
 return {r,index,choices,area:f.w*f.h,long:Math.max(f.w,f.h),short:Math.min(f.w,f.h)};
}
function fitsPrint(item,w,h){
 return item.choices.some(d=>d.w<=w-2*PACK_EDGE+PACK_EPS&&d.h<=h-2*PACK_EDGE+PACK_EPS);
}
// Maximal empty rectangles. The trailing gap is present on the bin and on
// each item, so there is never an extra gap between a card and the paper edge.
function cutFree(free,c){
 const chunks=[];
 for(const b of free){
  if(c.x>=b.right-PACK_EPS||c.right<=b.x+PACK_EPS||c.y>=b.bottom-PACK_EPS||c.bottom<=b.y+PACK_EPS){
   chunks.push(b);continue;
  }
  if(c.x>b.x+PACK_EPS)chunks.push({...b,right:c.x});
  if(c.right<b.right-PACK_EPS)chunks.push({...b,x:c.right});
  if(c.y>b.y+PACK_EPS)chunks.push({...b,bottom:c.y});
  if(c.bottom<b.bottom-PACK_EPS)chunks.push({...b,y:c.bottom});
 }
 const inside=(a,b)=>a.x>=b.x-PACK_EPS&&a.y>=b.y-PACK_EPS&&a.right<=b.right+PACK_EPS&&a.bottom<=b.bottom+PACK_EPS;
 return chunks.filter((a,i)=>!chunks.some((b,j)=>i!==j&&inside(a,b)&&(j<i||!inside(b,a))));
}
function tryPrint(bin,item,gap,rule,grid){
 let best=null,score=Infinity;
 for(const b of bin.free)for(const d of item.choices){
  if(grid&&bin.side&&bin.side!==d.mode)continue;
  const right=b.x+d.w+gap,bottom=b.y+d.h+gap;
  const x=b.right-right,y=b.bottom-bottom;
  if(x < -PACK_EPS||y < -PACK_EPS)continue;
  const small=Math.min(x,y),large=Math.max(x,y);
  const value=rule===0?small*1000+large:rule===1?bottom*1000+b.x:
    rule===2?right*1000+b.y:rule===3?large*1000+small:x*y+x*d.h+y*d.w;
  if(value>score+PACK_EPS||(Math.abs(value-score)<=PACK_EPS&&best&&d.penalty>=best.penalty))continue;
  best={...d,x:b.x,y:b.y,right,bottom,item};score=value;
 }
 if(!best)return false;
 bin.side=best.mode;
 bin.cards.push(best);
 bin.free=cutFree(bin.free,best);
 return true;
}
function packOrder(items,PW,PH,gap,limit,rule,grid,maxPages=Infinity){
 const bins=[],open=[];
 const minShort=Math.min(...items.map(c=>c.short))+gap,minLong=Math.min(...items.map(c=>c.long))+gap;
 const useful=b=>{
  const w=b.right-b.x+PACK_EPS,h=b.bottom-b.y+PACK_EPS;
  return Math.min(w,h)>=minShort&&Math.max(w,h)>=minLong;
 };
 for(const item of items){
  let bin=open.find(b=>tryPrint(b,item,gap,rule,grid));
  if(!bin){
   if(bins.length>=maxPages)return null;
   bin={cards:[],free:[{x:0,y:0,right:PW-2*PACK_EDGE+gap,bottom:PH-2*PACK_EDGE+gap}]};
   if(!tryPrint(bin,item,gap,rule,grid))return null;
   bins.push(bin);open.push(bin);
  }
  bin.free=bin.free.filter(useful);
  if(!bin.free.length||bin.cards.length>=limit)open.splice(open.indexOf(bin),1);
 }
 return bins;
}
function occupiedBounds(cards){
 return {w:Math.max(...cards.map(c=>c.x+c.w)),h:Math.max(...cards.map(c=>c.y+c.h))};
}
// Widen gutters only where existing clearance permits. Preserve at least one
// separating axis for every pair and centre the actual occupied bounding box.
function finishSheet(bin,PW,PH,baseGap){
 const raw=bin.cards,box=occupiedBounds(raw);
 const margin=Math.min((PW-box.w)/2,(PH-box.h)/2);
 const keep=Math.min(margin,Math.max(PACK_EDGE,safetyMargin()));
 const target=raw.length>1?Math.max(reserveSettings().gap,baseGap):baseGap;
 let extra=target-baseGap;
 const steps={};
 for(const [axis,size,available] of [['x','w',PW],['y','h',PH]]){
  const order=[...raw].sort((a,b)=>a[axis]-b[axis]),level=new Map();
  for(const c of order){
   let step=0;
   for(const [p,k] of level)if(p[axis]+p[size]+baseGap<=c[axis]+PACK_EPS)step=Math.max(step,k+1);
   level.set(c,step);
   if(step)extra=Math.min(extra,(available-2*keep-c[axis]-c[size])/step);
  }
  steps[axis]=level;
 }
 extra=Math.max(0,extra);
 const sorted=[...raw].sort((a,b)=>a.item.index-b.item.index);
 const cards=sorted.map(c=>({x:c.x+steps.x.get(c)*extra,y:c.y+steps.y.get(c)*extra,w:c.w,h:c.h,mode:c.mode}));
 const used=occupiedBounds(cards);
 for(const c of cards){c.x+=(PW-used.w)/2;c.y+=(PH-used.h)/2;}
 cards.actualGap=baseGap+extra;
 return {records:sorted.map(c=>c.item.r),cards};
}
function betterPack(a,b){
 if(!b)return true;
 for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>PACK_EPS)return a[i]<b[i];
 return false;
}
function planPrintSheets(live,paper,baseGap,limit,mode){
 const items=live.map((r,i)=>printItem(r,i,mode));
 const sorts=[items,...['area','long','short'].map(key=>[...items].sort((a,b)=>
  b[key]-a[key]||a.choices.length-b.choices.length||b.area-a.area||a.index-b.index))];
 const orders=sorts.filter((order,i)=>!sorts.slice(0,i).some(other=>other.every((x,j)=>order[j]===x)));
 let best=null;
 for(const paperMode of ['landscape','portrait']){
  const PW=paperMode==='landscape'?paper.wide:paper.short,PH=paperMode==='landscape'?paper.short:paper.wide;
  if(items.some(item=>!fitsPrint(item,PW,PH)))continue;
  // A smaller minimum gap can change the greedy order. Retain the default
  // 4 mm and intermediate feasible plans, even when a new fit scores worse.
  const gaps=[baseGap];
  for(let g=Math.floor(baseGap)+1;g<=4;g++)gaps.push(g);
  for(const gap of gaps)for(const order of orders)for(const rule of [0,1,2,3,4]){
   const bins=packOrder(order,PW,PH,gap,limit,rule,mode==='auto',best?.bins.length);
   if(!bins)continue;
   let least=Infinity,marginSum=0,rotated=0,displaced=0,position=0;
   for(const bin of bins){
    const {w,h}=occupiedBounds(bin.cards),m=Math.min(PW-w,PH-h)/2;
    least=Math.min(least,m);marginSum+=m;
    for(const c of bin.cards){rotated+=c.penalty;displaced+=Math.abs(c.item.index-position++);}
   }
   const score=[bins.length,-least,-marginSum,displaced,rotated];
   if(betterPack(score,best?.score))best={score,bins,PW,PH,paperMode,gap};
  }
 }
 if(!best)return null;
 const {bins,PW,PH,paperMode,gap}=best;
 bins.sort((a,b)=>Math.min(...a.cards.map(c=>c.item.index))-Math.min(...b.cards.map(c=>c.item.index)));
 const sheets=bins.map(bin=>finishSheet(bin,PW,PH,gap));
 const locations=new Map();
 sheets.forEach((sheet,p)=>sheet.records.forEach((r,j)=>locations.set(r,{p,j})));
 const count=Math.max(...sheets.map(s=>s.cards.length));
 return {sheets,locations,count,cards:sheets[0].cards,PW,PH,paperMode,paper,baseGap,mode};
}
// For identical cards, compare the row solver against a free-rectangle layout.
// Keep the regular plan on ties. This also covers non-shelf arrangements.
function extraUniformLayout(PW,PH,gap,limit,baseline){
 const f=filmOf(records.find(r=>r.file)),empty={cardOrient:'auto',printSize:sizeKeyOf(records.find(r=>r.file))};
 const bound=Math.min(limit,Math.floor((PW-2*PACK_EDGE+gap)*(PH-2*PACK_EDGE+gap)/((f.w+gap)*(f.h+gap))));
 if(!baseline||bound<=baseline.count)return null;
 let best=null;
 // A square sheet can hold four interlocking prints even when an
 // ordinary row of two portrait cards leaves room for just one more.
 const a=Math.min(f.w,f.h),b=Math.max(f.w,f.h),pitch=a+b+2*gap;
 const nx=Math.floor((PW-2*PACK_EDGE+gap+PACK_EPS)/pitch);
 const ny=Math.floor((PH-2*PACK_EDGE+gap+PACK_EPS)/pitch);
 if(nx*ny*4>baseline.count&&limit>baseline.count){
  const pinwheel=[[0,0,'landscape'],[b+gap,0,'portrait'],[a+gap,b+gap,'landscape'],[0,a+gap,'portrait']];
  const raw=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(const [x,y,mode] of pinwheel){
   if(raw.length===limit)break;
   raw.push({x:x+i*pitch,y:y+j*pitch,mode,...orientDims(mode,f),item:{index:raw.length}});
  }
  const {cards}=finishSheet({cards:raw},PW,PH,gap);
  best={cards,count:cards.length,rows:new Set(cards.map(c=>c.y)).size,actualGap:cards.actualGap};
 }
 for(const rule of [0,1,2,3]){
  const bin={cards:[],free:[{x:0,y:0,right:PW-2*PACK_EDGE+gap,bottom:PH-2*PACK_EDGE+gap}]};
  while(bin.cards.length<bound&&tryPrint(bin,printItem(empty,bin.cards.length,'mixed'),gap,rule,false)){}
  if(bin.cards.length<=(best?.count||baseline.count))continue;
  const {cards}=finishSheet(bin,PW,PH,gap);
  best={cards,count:cards.length,rows:new Set(cards.map(c=>c.y)).size,actualGap:cards.actualGap};
  if(best.count===bound)break;
 }
 return best;
}
