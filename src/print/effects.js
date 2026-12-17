const FILM_LOOKS={
 original:{name:'原图 / 无滤镜',desc:'保留原始影像',sat:1,contrast:1,bright:1,sepia:0,hue:0,tint:[255,255,255,0],fade:0,vignette:0},
 mist:{name:'晨雾负片',desc:'淡青暗部 · 柔暖亮部',curve:true,tint:[0,0,0,0]},
 dusk:{name:'暮色电影',desc:'蓝调暗部 · 琥珀高光',curve:true,tint:[0,0,0,0]},
 silver:{name:'银影黑白',desc:'中性灰阶 · 细腻亮部',curve:true,tint:[0,0,0,0]},
 warm:{name:'暖金负片',desc:'温暖肤色 · 轻复古',sat:1.10,contrast:1.06,bright:1.035,sepia:.19,hue:-5,tint:[244,166,90,.075],fade:.018,vignette:.16},
 fuji:{name:'日系清透',desc:'清淡绿色 · 柔光',sat:.91,contrast:.92,bright:1.075,sepia:.025,hue:7,tint:[164,219,198,.060],fade:.045,vignette:.07},
 vintage:{name:'复古褪色',desc:'偏暖灰 · 低反差',sat:.78,contrast:.86,bright:1.055,sepia:.18,hue:-3,tint:[235,195,136,.115],fade:.095,vignette:.18},
 cine:{name:'青橙电影',desc:'冷阴影 · 暖高光',sat:1.03,contrast:1.12,bright:.995,sepia:.05,hue:-9,tint:[48,130,147,.052],fade:.010,vignette:.29},
 chrome:{name:'浓郁反转片',desc:'高对比 · 颜色饱满',sat:1.30,contrast:1.16,bright:.985,sepia:0,hue:1,tint:[255,198,132,.018],fade:0,vignette:.12},
 bw:{name:'黑白银盐',desc:'复古黑白 · 深黑位',sat:0,contrast:1.18,bright:1.015,sepia:.04,hue:0,tint:[244,231,211,.045],fade:.018,vignette:.21},
 pastel:{name:'粉雾奶油',desc:'低对比 · 柔和奶油色',sat:.86,contrast:.88,bright:1.08,sepia:.08,hue:3,tint:[255,221,208,.08],fade:.08,vignette:.06},
 moody:{name:'冷调情绪',desc:'低饱和 · 阴影偏蓝',sat:.84,contrast:1.08,bright:.97,sepia:0,hue:9,tint:[118,150,186,.07],fade:.01,vignette:.24},
 sunset:{name:'落日琥珀',desc:'金橙高光 · 旅行感',sat:1.08,contrast:1.02,bright:1.02,sepia:.11,hue:-7,tint:[255,169,90,.09],fade:.025,vignette:.1},
 forest:{name:'森系胶片',desc:'绿色阴影 · 柔和空气感',sat:.93,contrast:.98,bright:1.03,sepia:.03,hue:11,tint:[121,171,138,.08],fade:.045,vignette:.11},
 instant:{name:'拍立得暖白',desc:'白边相纸感 · 轻微退色',sat:.96,contrast:.95,bright:1.04,sepia:.07,hue:-2,tint:[255,239,214,.07],fade:.05,vignette:.08},
 nocturne:{name:'夜色蓝调',desc:'夜景友好 · 稍冷偏蓝',sat:1.02,contrast:1.15,bright:.94,sepia:0,hue:14,tint:[92,118,164,.08],fade:0,vignette:.3}
};
// Each curve is sampled at 1/8 intervals of display-referred luma. The two
// chroma offsets vary with luma, keeping midtones separate from the toe and shoulder.
const printCurves={
 mist:{steps:[13,40,73,107,141,174,205,231,249],low:[-5,4,6],high:[5,1,-7],sat:.86},
 dusk:{steps:[7,26,53,87,125,163,199,229,250],low:[-7,1,14],high:[9,1,-9],sat:1.07},
 silver:{steps:[5,23,54,92,131,169,203,232,249],low:[0,0,0],high:[0,0,0],sat:0}
};
const toneTables=new Map();
function printToneTable(id){
 if(toneTables.has(id))return toneTables.get(id);
 const {steps,low,high,sat}=printCurves[id],table=new Float32Array(256*4);
 for(let i=0;i<256;i++){
  const u=i/255,q=u*8,j=Math.min(7,Math.floor(q)),t=q-j;
  const a=steps[j],b=steps[j+1],m=(b-(steps[j-1]??(2*a-b)))/2,n=((steps[j+2]??(2*b-a))-a)/2;
  const value=a+(b-a)*t*t*(3-2*t)+t*(1-t)*((1-t)*m-t*n);
  const shadows=(1-u)**2,lights=u*u;
  for(let k=0;k<3;k++)table[i*4+k]=value+low[k]*shadows+high[k]*lights;
  table[i*4+3]=sat*(.72+1.12*u*(1-u));
 }
 toneTables.set(id,table);
 return table;
}
function applyPrintTone(bytes,id,mix){
 if(mix<=0)return;
 const table=printToneTable(id);
 for(let i=0;i<bytes.length;i+=4){
  if(!bytes[i+3])continue;
  const r=bytes[i],g=bytes[i+1],b=bytes[i+2];
  const y=(54*r+183*g+19*b+128)>>8,j=y*4;
  const R=table[j],G=table[j+1],B=table[j+2],dr=r-y,dg=g-y,db=b-y;
  // Reduce chroma as a unit at the edge of the RGB gamut. Never clip just one channel.
  let s=table[j+3];
  if(dr)s=Math.min(s,dr>0?(255-R)/dr:-R/dr);
  if(dg)s=Math.min(s,dg>0?(255-G)/dg:-G/dg);
  if(db)s=Math.min(s,db>0?(255-B)/db:-B/db);
  bytes[i]=r+mix*(R+s*dr-r);
  bytes[i+1]=g+mix*(G+s*dg-g);
  bytes[i+2]=b+mix*(B+s*db-b);
 }
}
function printTone(rec){
 return currentLook(rec).curve&&rec.filmStrength!==0?rec.filmPreset:null;
}
const lerp=(a,b,t)=>a+(b-a)*t;
function currentLook(rec){return FILM_LOOKS[rec?.filmPreset]||FILM_LOOKS.original;}
function filmFilter(rec){const p=currentLook(rec),t=Math.max(0,Math.min(1,(rec?.filmStrength??75)/100));if(p===FILM_LOOKS.original||p.curve||t===0)return 'none';
 return `saturate(${(100*lerp(1,p.sat,t)).toFixed(1)}%) contrast(${(100*lerp(1,p.contrast,t)).toFixed(1)}%) brightness(${(100*lerp(1,p.bright,t)).toFixed(1)}%) sepia(${(100*p.sepia*t).toFixed(1)}%) hue-rotate(${(p.hue*t).toFixed(2)}deg)`;
}
function numberBadgeText(rec){
 const key=NUMBER_REPLACEMENTS[rec?.numberReplacement]?rec.numberReplacement:'none';
 return NUMBER_REPLACEMENTS[key].text;
}
function lutSelectOptions(selected=''){
 const rows=['<option value="">不使用 LUT</option>'];
 for(const lut of loadedLuts) rows.push(`<option value="${safe(lut.id)}" ${lut.id===selected?'selected':''}>${safe(lut.name)}</option>`);
 return rows.join('');
}
function findLut(id){return loadedLuts.find(x=>x.id===id)||null;}
function parseCubeLut(text,name){let size=0,title='',domainMin=[0,0,0],domainMax=[1,1,1],data=[];for(let line of String(text).replace(/^\uFEFF/,'').split(/\r?\n/)){line=line.replace(/#.*/,'').trim();if(!line)continue;const p=line.split(/\s+/),k=p[0].toUpperCase();if(k==='TITLE'){title=line.slice(5).trim().replace(/^"|"$/g,'');continue;}if(k==='LUT_1D_SIZE'||k==='LUT_1D_INPUT_RANGE')throw new Error('不支持 1D 或混合 LUT。');if(k==='LUT_3D_SIZE'){size=Number(p[1]);continue;}if(k==='DOMAIN_MIN'||k==='DOMAIN_MAX'){const v=p.slice(1).map(Number);if(v.length!==3||!v.every(Number.isFinite))throw new Error('DOMAIN 参数无效。');if(k==='DOMAIN_MIN')domainMin=v;else domainMax=v;continue;}if(k==='LUT_3D_INPUT_RANGE'){const v=p.slice(1).map(Number);if(v.length!==2||!v.every(Number.isFinite))throw new Error('输入范围无效。');domainMin=[v[0],v[0],v[0]];domainMax=[v[1],v[1],v[1]];continue;}const v=p.map(Number);if(v.length!==3||!v.every(Number.isFinite))throw new Error('不支持的 .cube 数据行。');data.push(...v);}if(!Number.isInteger(size)||size<2||size>64||data.length!==size**3*3||domainMin.some((v,i)=>v>=domainMax[i]))throw new Error('LUT 尺寸、数据长度或输入域无效（支持 2–64 阶纯 3D）。');return {id:'lut_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9),name:(title||name||'LUT').slice(0,60),size,domainMin,domainMax,data:new Float32Array(data),favorite:false};}
function lutIndex(lut,r,g,b){return ((b*lut.size+g)*lut.size+r)*3;}
function sampleLut(lut,r,g,b){const n=lut.size,N=n-1,d=lut.data,lo=lut.domainMin||[0,0,0],hi=lut.domainMax||[1,1,1],norm=(v,i)=>Math.max(0,Math.min(N,(v-lo[i])/(hi[i]-lo[i])*N)),x=norm(r,0),y=norm(g,1),z=norm(b,2),a=Math.floor(x),c=Math.floor(y),e=Math.floor(z),b1=Math.min(N,a+1),d1=Math.min(N,c+1),f=Math.min(N,e+1),tx=x-a,ty=y-c,tz=z-e,i000=lutIndex(lut,a,c,e),i100=lutIndex(lut,b1,c,e),i010=lutIndex(lut,a,d1,e),i110=lutIndex(lut,b1,d1,e),i001=lutIndex(lut,a,c,f),i101=lutIndex(lut,b1,c,f),i011=lutIndex(lut,a,d1,f),i111=lutIndex(lut,b1,d1,f),out=[0,0,0];for(let k=0;k<3;k++)out[k]=lerp(lerp(lerp(d[i000+k],d[i100+k],tx),lerp(d[i010+k],d[i110+k],tx),ty),lerp(lerp(d[i001+k],d[i101+k],tx),lerp(d[i011+k],d[i111+k],tx),ty),tz);return out;}
function applyLutPixels(c,lut,strength){const t=c.getContext('2d',{willReadFrequently:true}),im=t.getImageData(0,0,c.width,c.height),a=im.data;for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255,o=sampleLut(lut,r,g,b);a[i]=255*lerp(r,o[0],strength);a[i+1]=255*lerp(g,o[1],strength);a[i+2]=255*lerp(b,o[2],strength);}t.putImageData(im,0,0);return c;}
function cropLutCanvas(rec,w,h,lut){const c=document.createElement('canvas'),factor=Math.max(1,Number(calibration.scale)||1);c.width=Math.max(1,Math.ceil(PX(w)*factor));c.height=Math.max(1,Math.ceil(PX(h)*factor));if(c.width*c.height>pixelLimit()||Math.max(c.width,c.height)>16384)throw new Error('LUT 画布超出本机限制，请降低输出 PPI。');const t=c.getContext('2d',{willReadFrequently:true}),img=rec.img,nw=img.naturalWidth,nh=img.naturalHeight,deg=((Number(rec.rotate)||0)%360+360)%360,q=deg%180!==0,bw=q?nh:nw,bh=q?nw:nh,W=PX(w),H=PX(h),sc=Math.max(W/bw,H/bh)*rec.zoom;t.scale(c.width/W,c.height/H);t.translate(W/2-(bw*sc-W)*rec.dx/2,H/2-(bh*sc-H)*rec.dy/2);t.scale(rec.flipH?-1:1,rec.flipV?-1:1);t.rotate(deg*Math.PI/180);t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.drawImage(img,-nw*sc/2,-nh*sc/2,nw*sc,nh*sc);t.resetTransform();return applyLutPixels(c,lut,Math.max(0,Math.min(1,(rec.lutStrength??100)/100)));}
function clearLutCache(target){
 const list=target? [target] : records; for(const r of list){ if(!r) continue; r._lutCanvas=null; r._lutSig=''; }
}
function refreshLutSelects(){
 const batch=$('#batchLutSelect'); if(batch){ const value=batch.value; batch.innerHTML=lutSelectOptions(value); if(value && !findLut(value)) batch.value=''; }
 document.querySelectorAll('[data-lutid]').forEach(sel=>{ const wanted=records[Number(sel.dataset.lutid)]?.lutId||''; sel.innerHTML=lutSelectOptions(wanted); if(wanted && findLut(wanted)) sel.value=wanted; else sel.value=''; });
}
function restoreLut(x){if(!x||!/^lut_[a-z0-9_]+$/i.test(x.id)||!Number.isInteger(x.size)||x.size<2||x.size>64||!x.data||x.data.length!==x.size**3*3)return null;const data=new Float32Array(x.data);if(!data.every(Number.isFinite))return null;const lo=x.domainMin||[0,0,0],hi=x.domainMax||[1,1,1];if(lo.length!==3||hi.length!==3||!lo.every((v,i)=>Number.isFinite(v)&&Number.isFinite(hi[i])&&v<hi[i]))return null;return{id:x.id,name:String(x.name||'LUT').slice(0,60),size:x.size,data,domainMin:lo,domainMax:hi,favorite:!!x.favorite};}
function mergeLuts(a,b){const m=new Map();for(const x of [...a,...b])if(!m.has(x.id))m.set(x.id,x);return [...m.values()];}
function favoriteDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open('IFS_OFFLINE_TEST_LUT_Favorites',1);q.onupgradeneeded=()=>q.result.createObjectStore('luts',{keyPath:'id'});q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function persistFavorite(lut,on){const db=await favoriteDB();try{await new Promise((resolve,reject)=>{const tx=db.transaction('luts','readwrite'),store=tx.objectStore('luts');if(on)store.put({...lut,favorite:true});else store.delete(lut.id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
async function loadFavorites(){try{const db=await favoriteDB();let rows;try{rows=await new Promise((resolve,reject)=>{const q=db.transaction('luts').objectStore('luts').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}finally{db.close();}loadedLuts=mergeLuts(loadedLuts,rows.map(restoreLut).filter(Boolean));refreshLutLibrary();}catch(e){$('#lutFavoriteStatus').textContent='本机收藏存储不可用；可通过完整项目包保存 LUT。';}}
async function toggleFavorite(lut){const on=!lut.favorite;try{await persistFavorite(lut,on);lut.favorite=on;$('#lutFavoriteStatus').textContent=on?'已收藏到本机浏览器。':'已取消收藏。';refreshLutLibrary();}catch(e){$('#lutFavoriteStatus').textContent='本机收藏保存失败；请保存完整项目包。';}}
function lutThumbBase(){const c=document.createElement('canvas');c.width=180;c.height=120;const t=c.getContext('2d',{willReadFrequently:true});const rs=currentLayout?pageRecords(pageIndex):[],r=$('#lutPreviewSource').value==='sample'?null:(typeof selectedPreviewRecord!=='undefined'&&selectedPreviewRecord?.img?selectedPreviewRecord:rs.find(x=>x?.img));if(r?.img){const im=r.img,sc=Math.max(180/im.naturalWidth,120/im.naturalHeight);t.drawImage(im,(180-im.naturalWidth*sc)/2,(120-im.naturalHeight*sc)/2,im.naturalWidth*sc,im.naturalHeight*sc);}else{const colors=['#d6b0a1','#97b8c3','#7c9460','#dfb565','#425b91','#ae5478','#202020','#808080','#e9e9e9'];colors.forEach((v,i)=>{t.fillStyle=v;t.fillRect(i%3*60,Math.floor(i/3)*40,60,40);});}return c;}
function refreshLutLibrary(){const box=$('#lutLibrary');if(!box)return;box.replaceChildren();refreshLutSelects();const list=loadedLuts.filter(x=>!$('#lutFavoritesOnly').checked||x.favorite).sort((a,b)=>Number(b.favorite)-Number(a.favorite));if(!list.length){box.textContent='暂无 LUT。';return;}const base=lutThumbBase();const original=document.createElement('div');original.className='lutPreviewCard';original.textContent='原图 / 色板';original.appendChild(base);box.appendChild(original);for(const lut of list){const card=document.createElement('div');card.className='lutPreviewCard';const title=document.createElement('strong');title.textContent=lut.name+' · '+lut.size+'³';const c=document.createElement('canvas');c.width=base.width;c.height=base.height;c.getContext('2d').drawImage(base,0,0);applyLutPixels(c,lut,Number($('#batchLutStrength').value)/100);const buttons=document.createElement('div');buttons.className='miniBtns';const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='minor';b.textContent=label;b.onclick=fn;buttons.appendChild(b);};add(lut.favorite?'★ 已收藏':'☆ 收藏',()=>toggleFavorite(lut));add('选择',()=>{$('#batchLutSelect').value=lut.id;msg('已选择 '+lut.name+'，点击套用 LUT 应用于整批。');});add('移除',()=>removeLut(lut.id));card.append(title,c,buttons);box.appendChild(card);}}

async function removeLut(id){
 const lut=findLut(id); if(!lut) return;if(lut.favorite){if(!confirm('此 LUT 已收藏，移除也会删除本机收藏，继续？'))return;try{await persistFavorite(lut,false);}catch(e){msg('无法移除本机收藏。');return;}} loadedLuts=loadedLuts.filter(x=>x.id!==id); lutRevision++;
 records.forEach(r=>{ if(r?.lutId===id){ r.lutId=''; r.lutStrength=100; } }); clearLutCache(); refreshLutLibrary(); buildSlots(); draw();
 $('#lutStatus').textContent=`已移除 LUT「${lut.name}」。`; msg(`已移除 LUT「${lut.name}」。`);
}
async function importLutFile(file){
 if(file.size>32*1024*1024||loadedLuts.length>=24)throw new Error('单个 LUT 不超过32MB，当前库最多24项。');const parsed=parseCubeLut(await file.text(),file.name.replace(/\.[^.]+$/,''));

 loadedLuts.push(parsed); lutRevision++; refreshLutLibrary();
 $('#batchLutSelect').value=parsed.id; $('#lutStatus').textContent=`已导入 LUT「${parsed.name}」；可整批或逐张套用。`; msg(`LUT 导入成功：${parsed.name}`);
}

const GRAIN_TILE=192;
let grainPattern=null;
function getGrainPattern(){
 if(grainPattern)return grainPattern;
 const c=document.createElement('canvas');c.width=c.height=GRAIN_TILE;
 const cctx=c.getContext('2d'),pixels=cctx.createImageData(GRAIN_TILE,GRAIN_TILE);
 // deterministic noise: repeatable at preview and print time
 let state=17863517;
 for(let i=0;i<GRAIN_TILE*GRAIN_TILE;i++){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   const v=(state>>>23)&255;const k=i*4;
   pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=v>128?250:8;
   pixels.data[k+3]=Math.round(55+130*Math.abs(v-128)/128);
 }
 cctx.putImageData(pixels,0,0);
 grainPattern=ctx.createPattern(c,'repeat');return grainPattern;
}
function filmAtmosphere(rec,x,y,w,h){const p=currentLook(rec),t=Math.max(0,Math.min(1,(rec?.filmStrength??75)/100));
 if(p===FILM_LOOKS.original||t===0)return;
 ctx.save();ctx.beginPath();ctx.rect(PX(x),PX(y),PX(w),PX(h));ctx.clip();
 if(p.tint[3]){ctx.fillStyle=`rgba(${p.tint[0]},${p.tint[1]},${p.tint[2]},${(p.tint[3]*t).toFixed(4)})`;ctx.fillRect(PX(x),PX(y),PX(w),PX(h));}
 if(p.fade){ctx.fillStyle=`rgba(246,235,216,${(p.fade*t).toFixed(4)})`;ctx.fillRect(PX(x),PX(y),PX(w),PX(h));}
 if(p===FILM_LOOKS.cine){const g=ctx.createLinearGradient(PX(x),PX(y+h),PX(x+w),PX(y));g.addColorStop(0,`rgba(14,88,119,${.055*t})`);g.addColorStop(1,`rgba(255,150,77,${.065*t})`);ctx.fillStyle=g;ctx.fillRect(PX(x),PX(y),PX(w),PX(h));}
 const grain=rec.filmGrain??18;
 if(grain>0){ctx.save();ctx.globalAlpha=.29*t*(grain/100);
  const pattern=getGrainPattern();
  // Anchor the texture to the image, not the sheet origin.
  ctx.translate(PX(x),PX(y));ctx.scale(renderPpi/300,renderPpi/300);
  ctx.fillStyle=pattern;ctx.fillRect(0,0,w*300/25.4,h*300/25.4);ctx.restore();}
 if(p.vignette){const cx=PX(x+w/2),cy=PX(y+h/2);const radius=Math.max(PX(w),PX(h))*.72;
 const g=ctx.createRadialGradient(cx,cy,radius*.24,cx,cy,radius);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.57,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(7,6,4,${(p.vignette*t).toFixed(3)})`);
 ctx.fillStyle=g;ctx.fillRect(PX(x),PX(y),PX(w),PX(h));}
 ctx.restore();
}
// V28 non-destructive color pipeline. All numeric edits are relative to decoded sRGB, not RAW.
const GRADE_FIELDS={exposure:['亮度 (EV)',-3,3,.1],temp:['冷暖',-100,100,1],contrast:['对比度',-100,100,1],saturation:['饱和度',-100,100,1]};
const clamp01=x=>Math.max(0,Math.min(1,x));
function gradeNumber(x,lo,hi,def=0){x=Number(x);return Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):def;}
function cleanGrade(raw){const p={};for(const [k,[,lo,hi]] of Object.entries(GRADE_FIELDS))p[k]=gradeNumber(raw?.[k]??0,lo,hi);return p;}
function gradeActive(p){return Object.keys(GRADE_FIELDS).some(k=>Number(p?.[k]??0)!==0);}
const gradeColorActive=gradeActive;
const gradeLuma=(r,g,b)=>.2126*r+.7152*g+.0722*b;
function gradeLinear(v){return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}
function gradeSRGB(v){v=clamp01(v);return v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;}
const gradeTableCache=new Map();
function gradeColorTable(p){const key=JSON.stringify(p);if(gradeTableCache.has(key))return gradeTableCache.get(key);const n=33,N=n-1,data=new Float32Array(n*n*n*3),temp=p.temp/100,ev=2**p.exposure,rm=ev*2**(.40*temp),gm=ev,bm=ev*2**(-.40*temp),lin=Array.from({length:n},(_,i)=>gradeLinear(i/N));let o=0;
 for(let bz=0;bz<n;bz++)for(let gy=0;gy<n;gy++)for(let rx=0;rx<n;rx++){let r=gradeSRGB(lin[rx]*rm),g=gradeSRGB(lin[gy]*gm),b=gradeSRGB(lin[bz]*bm);const y=gradeLuma(r,g,b),c=p.contrast/100,delta=(y-.5)*(c>=0?c*.8:c*.65);r=clamp01(r+delta);g=clamp01(g+delta);b=clamp01(b+delta);const yy=gradeLuma(r,g,b),sat=1+p.saturation/100;data[o++]=clamp01(yy+(r-yy)*sat);data[o++]=clamp01(yy+(g-yy)*sat);data[o++]=clamp01(yy+(b-yy)*sat);}
 const tab={size:n,data,domainMin:[0,0,0],domainMax:[1,1,1]};if(gradeTableCache.size>=4)gradeTableCache.delete(gradeTableCache.keys().next().value);gradeTableCache.set(key,tab);return tab;}
// Precalculate 8-bit source coordinates and use the same interpolation ordering as .cube LUTs.
function applyGradeTable(a,tab,strength=1){if(strength<=0)return;const n=tab.size,N=n-1,d=tab.data,domainMin=tab.domainMin||[0,0,0],domainMax=tab.domainMax||[1,1,1],lo=[],hi=[],frac=[];for(let k=0;k<3;k++){const l=new Uint16Array(256),h=new Uint16Array(256),f=new Float32Array(256);for(let i=0;i<256;i++){const v=clamp01((i/255-domainMin[k])/(domainMax[k]-domainMin[k]))*N;l[i]=Math.floor(v);h[i]=Math.min(N,l[i]+1);f[i]=v-l[i];}lo.push(l);hi.push(h);frac.push(f);}
 for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const r=a[i],g=a[i+1],b=a[i+2],x=lo[0][r],xx=hi[0][r],y=lo[1][g]*n,yy=hi[1][g]*n,z=lo[2][b]*n*n,zz=hi[2][b]*n*n,tx=frac[0][r],ty=frac[1][g],tz=frac[2][b],i0=(z+y+x)*3,i1=(z+y+xx)*3,i2=(z+yy+x)*3,i3=(z+yy+xx)*3,i4=(zz+y+x)*3,i5=(zz+y+xx)*3,i6=(zz+yy+x)*3,i7=(zz+yy+xx)*3;
  for(let k=0;k<3;k++){const c0=lerp(lerp(d[i0+k],d[i1+k],tx),lerp(d[i2+k],d[i3+k],tx),ty),c1=lerp(lerp(d[i4+k],d[i5+k],tx),lerp(d[i6+k],d[i7+k],tx),ty);a[i+k]=lerp(a[i+k],255*lerp(c0,c1,tz),strength);}
 }}
function gradeCropCanvas(rec,w,h,p,lut){const c=document.createElement('canvas'),factor=Math.max(1,Number(calibration.scale)||1),W=PX(w),H=PX(h);c.width=Math.max(1,Math.ceil(W*factor));c.height=Math.max(1,Math.ceil(H*factor));if(c.width*c.height>pixelLimit()||Math.max(c.width,c.height)>16384)throw new Error('调色画布超出本机限制，请降低输出 PPI。');const t=c.getContext('2d',{willReadFrequently:true}),img=rec.img,nw=img.naturalWidth,nh=img.naturalHeight,deg=((Number(rec.rotate)||0)%360+360)%360,q=deg%180!==0,bw=q?nh:nw,bh=q?nw:nh,sc=Math.max(W/bw,H/bh)*rec.zoom;
 try{t.scale(c.width/W,c.height/H);t.translate(W/2-(bw*sc-W)*rec.dx/2,H/2-(bh*sc-H)*rec.dy/2);t.scale(rec.flipH?-1:1,rec.flipV?-1:1);t.rotate(deg*Math.PI/180);t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.drawImage(img,-nw*sc/2,-nh*sc/2,nw*sc,nh*sc);
 // Pixel operations use backing-store coordinates even on a rotated card.
 t.resetTransform();
 const im=t.getImageData(0,0,c.width,c.height),strength=clamp01((rec.lutStrength??100)/100);if(gradeColorActive(p))applyGradeTable(im.data,gradeColorTable(p,null,0));if(lut&&strength>0)applyGradeTable(im.data,lut,strength);
 const tone=printTone(rec);
 if(tone)applyPrintTone(im.data,tone,clamp01((rec.filmStrength??75)/100));
 t.putImageData(im,0,0);return c;}catch(e){c.width=c.height=1;throw e;}}
