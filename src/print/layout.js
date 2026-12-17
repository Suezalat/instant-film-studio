function makeRecord(i){return {slot:i,printSize:filmKey,file:null,img:null,url:null,fingerprint:null,date:'----.--.--',number:'',archive:false,showNumber:false,numberReplacement:archiveReplacementDefault,stamp66:cleanStamp66(batchStamp66),zoom:1,dx:0,dy:0,rotate:0,autoRotate:true,flipH:false,flipV:false,cardOrient:'auto',filmPreset:'original',filmStrength:75,filmGrain:18,lutId:'',lutStrength:100,adjustments:cleanGrade(),captionMode:'meta',captionText:'',frameTitle:null,metaText:'',frameStyle:'classic',borderColor:'white',fontStyle:'auto',takenAt:'',importOrder:0,exactHash:'',visualHash:'',_lutCanvas:null,_lutSig:''};}
function ensureRecords(n){while(records.length<n)records.push(makeRecord(records.length));} // Preserve hidden photos when shrinking paper
function paperSpec(){
 const key=$('#paperType').value;
 if(key!=='custom')return PAPERS[key]||PAPERS['4r'];
 const w=Number($('#customW').value),h=Number($('#customH').value);
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<60||h<60||w>420||h>420)return null;
 return{name:'自定义',wide:Math.max(w,h),short:Math.min(w,h),actualW:w,actualH:h};
}
function orientDims(mode,f=filmOf(records.find(r=>r.file))){const portrait=f.h>=f.w?{w:f.w,h:f.h}:{w:f.h,h:f.w};return mode==='portrait'?portrait:{w:portrait.h,h:portrait.w};}
function requiredOrientations(){const load=records.filter(r=>r.file);return{portrait:load.filter(r=>r.cardOrient==='portrait').length,landscape:load.filter(r=>r.cardOrient==='landscape').length,loaded:load.length};}
// Dynamic-programming shelf packing. In each row, portrait/landscape instant prints can coexist.
// Each DP state stores the minimum consumed paper height for a number of cards and portrait count.
function safetyMargin(){const x=Number($('#safeMargin').value);return Number.isFinite(x)&&x>=3.2&&x<=25?x:6.5;}
function smartRows(PW,PH,gap,limit,need,margin=3.2){
 const availableW=PW-2*margin,availableH=PH-2*margin;
 const P=orientDims('portrait'),L=orientDims('landscape');
 let rowOptions=[];
 for(let p=0;p<=limit;p++)for(let l=0;l<=limit-p;l++){
  const total=p+l;if(!total)continue;
  const w=p*P.w+l*L.w+(total-1)*gap;
  if(w>availableW+1e-6)continue;
  const h=Math.max(p?P.h:0,l?L.h:0);
  rowOptions.push({p,l,total,w,h});
 }
 if(!rowOptions.length)return null;
 // dominated options of same total and portrait count are identical by construction.
 let state=Array.from({length:limit+1},()=>new Map());
 state[0].set(0,{height:-gap,rows:[]});
 for(let count=0;count<limit;count++)for(const [pCount,entry] of state[count]){
   for(const opt of rowOptions){const nextCount=count+opt.total;if(nextCount>limit)continue;
     const nextP=pCount+opt.p,used=entry.height+gap+opt.h;
     if(used>availableH+1e-7)continue;
     const prior=state[nextCount].get(nextP);
     if(!prior || used<prior.height-0.001){state[nextCount].set(nextP,{height:used,rows:[...entry.rows,opt]});}
   }
 }
 const candidates=[];
 for(let count=1;count<=limit;count++)for(const [pCount,e] of state[count]){
   if(pCount<need.portrait||count-pCount<need.landscape)continue;
   if(count<Math.min(need.loaded,limit))continue;
   const mixed=(pCount>0 && count-pCount>0)?1:0;
   candidates.push({count,pCount,landscapeCount:count-pCount,height:e.height,rows:e.rows,mixed});
 }
 if(!candidates.length)return null;
 candidates.sort((a,b)=>b.count-a.count||a.height-b.height||a.mixed-b.mixed);
 const best=candidates[0],cards=[];
 const usedHeight=best.height,startY=(PH-usedHeight)/2;
 const maxRowW=Math.max(...best.rows.map(r=>r.w)),blockX0=(PW-maxRowW)/2;
 let y=startY;
 for(const row of best.rows){
   let x=blockX0;
   // Group same-orientation cards and align to top/left edges for straight guillotine cuts.
   const modes=[...Array(row.p).fill('portrait'),...Array(row.l).fill('landscape')];
   for(const mode of modes){const d=mode==='portrait'?P:L;cards.push({x,y,w:d.w,h:d.h,mode});x+=d.w+gap;}
   y+=row.h+gap;
 }
 return{cards,count:best.count,rows:best.rows.length,cols:Math.max(...best.rows.map(r=>r.total)),height:best.height};
}
function gridLayout(PW,PH,gap,limit,mode,margin=3.2){
 const availableW=PW-2*margin,availableH=PH-2*margin;
 let candidates=[];
 for(const cm of (mode==='auto'?['portrait','landscape']:[mode])){
  const d=orientDims(cm),cols=Math.floor((availableW+gap)/(d.w+gap)),rows=Math.floor((availableH+gap)/(d.h+gap));
  const count=Math.min(limit,Math.max(0,cols*rows));
  if(count<1)continue;
  const usedCols=Math.min(cols,count),usedRows=Math.ceil(count/cols);
  let cards=[];
  const y0=(PH-(usedRows*d.h+(usedRows-1)*gap))/2,x0=(PW-(usedCols*d.w+(usedCols-1)*gap))/2;
  for(let r=0;r<usedRows;r++){
    const n=Math.min(cols,count-r*cols);
    for(let c=0;c<n;c++)cards.push({x:x0+c*(d.w+gap),y:y0+r*(d.h+gap),w:d.w,h:d.h,mode:cm});
  }
  candidates.push({cards,count,cols,rows:usedRows,score:count*100000+count*d.w*d.h});
 }
 candidates.sort((a,b)=>b.score-a.score);
 return candidates[0]||null;
}
function assignCardsToRecords(places, pool=records){
 const cards=places.map(c=>({...c})),assigned=new Array(cards.length),available=new Set(cards.map((_,i)=>i));
 for(let ri=0;ri<Math.min(pool.length,cards.length);ri++){
   const r=pool[ri];if(!r.file||r.cardOrient==='auto')continue;
   let found=[...available].find(i=>cards[i].mode===r.cardOrient);
   if(found===undefined)continue;
   assigned[ri]=cards[found];available.delete(found);
 }
 for(let i=0;i<Math.min(pool.length,cards.length);i++){if(assigned[i]||pool[i].cardOrient!=='auto'||!pool[i].autoRotate)continue;const dir=sourcePhotoDirection(pool[i]);const found=[...available].find(j=>cards[j].mode===dir);if(found!==undefined){assigned[i]=cards[found];available.delete(found);}}
 const free=[...available];for(let i=0;i<cards.length;i++)if(!assigned[i])assigned[i]=cards[free.shift()];
 return assigned;
}
// V22: original capacity is a hard priority; margins and cutting gaps are optimized within it.
function numericSetting(id,def,min,max){const raw=$('#'+id).value;const n=Number(raw);return raw!==''&&Number.isFinite(n)?Math.max(min,Math.min(max,n)):def;}
function reserveSettings(){return{angle:numericSetting('skewReserve',1,0,5),shift:numericSetting('feedReserve',1,0,10),border:numericSetting('printerBorder',2,0,15),gap:numericSetting('cutGapTarget',6,1,12)};}
function placementAt(PW,PH,gap,limit,mode,need,margin){return mode==='mixed'?smartRows(PW,PH,gap,limit,need,margin):gridLayout(PW,PH,gap,limit,mode,margin);}
function optimizePlacement(PW,PH,count,mode,need,baseGap){
 const base=placementAt(PW,PH,baseGap,count,mode,need,3.2);if(!base||base.count!==count)return null;
 let lo=3.2,hi=Math.min(PW,PH)/2,best=base;
 for(let i=0;i<13;i++){const mid=(lo+hi)/2,v=placementAt(PW,PH,baseGap,count,mode,need,mid);if(v&&v.count===count){lo=mid;best=v;}else hi=mid;}
 // Use surplus along the other axis for cutting space, retaining virtually all of the best minimum outer margin.
 const minMargin=Math.max(3.2,lo-.10),target=Math.max(baseGap,reserveSettings().gap);let gl=baseGap,gh=target;
 const fit=g=>{const v=placementAt(PW,PH,g,count,mode,need,minMargin);return v&&v.count===count?v:null;};
 if(count>1&&target>baseGap){const full=fit(target);if(full){best=full;gl=target;}else{for(let i=0;i<9;i++){const mid=(gl+gh)/2,v=fit(mid);if(v){gl=mid;best=v;}else gh=mid;}}}
 return {...best,actualGap:gl,optimizedMargin:lo};
}
function chooseLayout(paper=paperSpec(),gap=Number($('#gapMm').value)){
 if(!paper)return null;
 if(!Number.isFinite(gap)||gap<1||gap>12)return null;
 const limit=Math.max(1,Math.min(MAX_RENDER_SLOTS,Math.floor(Number($('#maxSlots').value)||40))),needs={portrait:0,landscape:0,loaded:0},mode=$('#cardOrientMode').value,options=[];
 const live=records.filter(r=>r.file);
 if(sizeCounts(live).size>1||(['mixed','auto'].includes(mode)&&live.some(r=>r.cardOrient!=='auto'))){
  return planPrintSheets(live,paper,gap,limit,mode);
 }
 for(const paperMode of ['landscape','portrait']){
  const PW=paperMode==='landscape'?paper.wide:paper.short,PH=paperMode==='landscape'?paper.short:paper.wide;
  const baseline=placementAt(PW,PH,gap,limit,mode,needs,3.2);if(!baseline)continue;
  const v=(mode==='mixed'&&extraUniformLayout(PW,PH,gap,limit,baseline))||optimizePlacement(PW,PH,baseline.count,mode,{...needs,loaded:baseline.count},gap)||baseline;
  options.push({...v,PW,PH,paperMode,paper,baseGap:gap,mode,pageCache:new Map()});
 }
 options.sort((a,b)=>b.count-a.count|| (b.optimizedMargin||0)-(a.optimizedMargin||0)||a.rows-b.rows);
 return options[0]||null;
}
function activeLayout(){return currentLayout||chooseLayout();}
function cardsForPage(n){
 const L=currentLayout;if(!L)return[];if(L.sheets)return L.sheets[n]?.cards||[];const rs=pageRecords(n),ids=[];
 for(let i=0;i<L.count;i++)if(rs[i]?.file)ids.push(i);
 if(!ids.length)return L.cards;
 const pool=ids.map(i=>rs[i]),key=ids.map(i=>i+':'+(rs[i].cardOrient||'auto')+':'+sourcePhotoDirection(rs[i])+':'+Number(!!rs[i].autoRotate)).join(',');
 if(L.pageCache.has(key))return L.pageCache.get(key);
 const needs={portrait:pool.filter(r=>r.cardOrient==='portrait').length,landscape:pool.filter(r=>r.cardOrient==='landscape').length,loaded:pool.length};
 let v=optimizePlacement(L.PW,L.PH,pool.length,L.mode,needs,L.baseGap);
 if(!v)v=optimizePlacement(L.PW,L.PH,pool.length,L.mode,{portrait:0,landscape:0,loaded:pool.length},L.baseGap);
 if(!v&&L.mode==='mixed'&&pool.length<L.count){
  const group=planPrintSheets(pool,L.paper,L.baseGap,L.count,L.mode);
  if(group?.sheets.length===1&&group.PW===L.PW)v={cards:group.cards,actualGap:group.cards.actualGap};
 }
 if(!v)v={cards:L.cards.slice(0,pool.length),actualGap:L.actualGap};
 const mapped=assignCardsToRecords(v.cards,pool),out=new Array(L.count);
 ids.forEach((i,j)=>out[i]=mapped[j]);out.actualGap=v.actualGap??L.baseGap;
 const occupied=out.filter(Boolean);if(occupied.length){const left=Math.min(...occupied.map(c=>c.x)),right=Math.max(...occupied.map(c=>c.x+c.w)),top=Math.min(...occupied.map(c=>c.y)),bottom=Math.max(...occupied.map(c=>c.y+c.h));const dx=(L.PW-left-right)/2,dy=(L.PH-top-bottom)/2;for(let j=0;j<out.length;j++)if(out[j])out[j]={...out[j],x:out[j].x+dx,y:out[j].y+dy};}
 L.pageCache.set(key,out);return out;
}
function centeredCardsForPage(n){return cardsForPage(n);}
function clearanceForPage(n){
 const L=currentLayout;if(!L)return null;const cards=cardsForPage(n),active=cards.filter(Boolean);if(!active.length)return null;
 // Full-sheet guides are intentionally clipped at the paper boundary; check finished cards only.
 const extra=0.1,scale=Math.max(.95,Math.min(1.05,Number(calibration.scale)||1)),a=(Number(calibration.angle)||0)*Math.PI/180;
 const cx=L.PW/2,cy=L.PH/2,cos=Math.cos(a),sin=Math.sin(a),pts=[],finish=[];
 function point(x,y){const xx=(x-cx)*scale,yy=(y-cy)*scale;return[cx+calibration.dx+cos*xx-sin*yy,cy+calibration.dy+sin*xx+cos*yy];}
 for(const c of active){for(const x of [c.x-extra,c.x+c.w+extra])for(const y of [c.y-extra,c.y+c.h+extra])pts.push(point(x,y));for(const x of [c.x,c.x+c.w])for(const y of [c.y,c.y+c.h])finish.push(point(x,y));}
 const edge=p=>[Math.min(...p.map(q=>q[0])),L.PW-Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),L.PH-Math.max(...p.map(q=>q[1]))];
 const edges=edge(pts),finished=edge(finish),r=reserveSettings(),t=r.angle*Math.PI/180,st=Math.sin(t),ct=1-Math.cos(t),extraShift=r.shift+r.border;
 // A conservative component-wise bound over all residual rotations in [-t,+t] about paper center, and translations.
 const risks=[Infinity,Infinity,Infinity,Infinity];for(const [x,y] of pts){const ax=Math.abs(x-cx),ay=Math.abs(y-cy),ex=ax*ct+ay*st+extraShift,ey=ay*ct+ax*st+extraShift;risks[0]=Math.min(risks[0],x-ex);risks[1]=Math.min(risks[1],L.PW-x-ex);risks[2]=Math.min(risks[2],y-ey);risks[3]=Math.min(risks[3],L.PH-y-ey);}
 return{edges,min:Math.min(...edges),finished,residual:risks,residualMin:Math.min(...risks),gap:cards.actualGap??L.actualGap??L.baseGap};
}
function unsafePages(){const bad=[];if(!currentLayout)return bad;for(let p=0;p<getPageCount();p++){if(!pageRecords(p).some(r=>r.file))continue;const c=clearanceForPage(p);if(c&&c.min<0)bad.push(p+1);}return bad;}
function riskPages(){const bad=[];if(!currentLayout)return bad;for(let p=0;p<getPageCount();p++){if(!pageRecords(p).some(r=>r.file))continue;const c=clearanceForPage(p);if(c&&c.residualMin<0)bad.push(p+1);}return bad;}
function showClearance(){const el=$('#clearanceStatus'),c=clearanceForPage(pageIndex);if(!c){el.textContent='纸张过小，无法计算余量。';return;}const sides=v=>`左 ${v[0].toFixed(1)} / 右 ${v[1].toFixed(1)} / 上 ${v[2].toFixed(1)} / 下 ${v[3].toFixed(1)} mm`;
 el.textContent=`实际排版间距 ${c.gap.toFixed(1)} mm（单张不适用）。成品边距：${sides(c.finished)}。含成品边缘余量：${sides(c.edges)}。扣除预计歪斜、偏移与非打印区后的净余量：${sides(c.residual)}。${c.min<0?'可能超出纸面，禁止导出。':c.residualMin<0?'有截断风险；容量不变，请试印或减少固定补偿。': '在设定的误差范围内，预计仍有安全余量。'}${Math.min(...c.finished)<safetyMargin()?' 未达到期望成品边距，已优先保留容量。':''}`;el.style.color=c.min<0||c.residualMin<0?'#ffd3a8':'#bee0cf';}
function mismatchedPages(){
 const cap=getPageCapacity();if(!cap)return [];
 const bad=[];for(let pg=0;pg<getPageCount();pg++){
   const cards=cardsForPage(pg),rs=pageRecords(pg);
   if(rs.some((r,j)=>r?.file&&r.cardOrient!=='auto'&&r.cardOrient!==cards[j]?.mode))bad.push(pg+1);
 }
 return bad;
}

function setupButtons(){
  const box=$('#filmButtons'); box.innerHTML='';
  for(const [key,f] of Object.entries(FILMS)){
    const b=document.createElement('button'); b.type='button'; b.className='formatBtn'+(key===filmKey?' active':'');
    const dims=dimStr(f.w)+' × '+dimStr(f.h);
    b.dataset.key=key;
    b.innerHTML='<i aria-hidden="true"></i><b>'+PRINT_LABELS[key]+'</b><small>'+dims+'</small>';
    b.setAttribute('aria-label',f.name+'，'+dims+' 毫米，仅修改当前照片');
    const sample=b.querySelector('i');
    sample.style.cssText='width:'+f.w*.31+'px;height:'+f.h*.31+'px;padding:'+
     [f.photoY,f.w-f.photoX-f.imgW,f.h-f.photoY-f.imgH,f.photoX].map(v=>v*.31+'px').join(' ');
    b.onclick=()=>{
     if(archiveBusy())return;
     const r=selectedPreviewRecord;
     if(!r?.img||!records.includes(r)||key===sizeKeyOf(r))return;
     closeHistoryGroup82();printState82(r);r.printSize=key;recordPrint82(r);
     relayout();
     msg(currentLayout?'仅此张改为 '+PRINT_LABELS[key]+' · 共 '+getPageCount()+' 页。':
      '已保留 '+PRINT_LABELS[key]+' 实际尺寸，请在排版打印中更换纸张或方向。');
    };
    box.appendChild(b);
  }
  const sel=$('#paperType'); sel.innerHTML='';
  for(const [key,p] of Object.entries(PAPERS)){
    const op=document.createElement('option'); op.value=key; op.textContent=`${p.name} · ${dimStr(p.short)}×${dimStr(p.wide)} mm`; if(key==='4r') op.selected=true; sel.appendChild(op);
  }
  const custom=document.createElement('option');custom.value='custom';custom.textContent='自定义宽高（mm）';sel.appendChild(custom);
}
function updateMeta(){
 const f=filmOf(selectedPreviewRecord),L=currentLayout,p=paperSpec();
 $('#filmMeta').textContent=`${f.name}：成品 ${dimStr(f.w)} × ${dimStr(f.h)} mm；图像区 ${dimStr(f.imgW)} × ${dimStr(f.imgH)} mm。${f.photoY+f.imgH>=f.h-.05?' 无边框：不印相框日期、参数及印戳。':' 日期、参数及印戳仅显示在原相纸留白区。'}`;
 if(!L){$('#paperMeta').textContent='纸张尺寸或安全边距不适合当前相纸；请降低边距或换大纸张。';$('#slotSummary').textContent='0 SLOTS';$('#paperLabel').textContent='纸张配置错误';return;}
 const used=records.filter(r=>r.file).length;
 if(!L.sheets)$('#paperMeta').innerHTML=`<strong>${p.name}</strong> ${dimStr(L.PW)}×${dimStr(L.PH)} mm：每页预计可放 <strong>${L.count} 张</strong>，${L.rows} 行（${$('#cardOrientMode').value==='mixed'?'智能混排':'整齐排列'}），已导入 ${used} 张。`;
 if(L.sheets)$('#paperMeta').textContent=p.name+' · '+used+' 张照片 · '+L.sheets.length+' 页。按成品尺寸自动补位，原图顺序不变。';
 $('#slotSummary').textContent=L.sheets?L.sheets.length+' 页':`${L.count} SLOTS`;
 $('#slotsMeta').textContent='可批量导入或逐张编辑；变更纸张后保留已导入照片，自动分页，放不下时会提示换纸。';
 $('#paperLabel').textContent=`${p.name} · ${L.paperMode==='landscape'?'横':'竖'}向`;
}
// V109: slot controls belong to a specific record, not the current array position alone.
