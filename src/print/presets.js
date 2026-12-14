const clone54=x=>JSON.parse(JSON.stringify(x));
const defaults54=r=>({filmKey:filmKey,filmPreset:r.filmPreset||'original',filmStrength:r.filmStrength??75,filmGrain:r.filmGrain??18,lutId:r.lutId||'',lutStrength:r.lutStrength??100,adjustments:cleanGrade(r.adjustments),frameStyle:r.frameStyle||'classic',borderColor:r.borderColor||'white',fontStyle:r.fontStyle||'auto',cardOrient:r.cardOrient||'auto',zoom:r.zoom||1,dx:r.dx||0,dy:r.dy||0,rotate:r.rotate||0,autoRotate:false,flipH:!!r.flipH,flipV:!!r.flipV,fit:'contain',margin:8,texts:[],dateStamp:false});
function validateDigital54(raw,r){const d=defaults54(r),v=raw&&typeof raw==='object'?raw:{};for(const [k,dict] of Object.entries({filmKey:FILMS,filmPreset:FILM_LOOKS,frameStyle:FRAME_STYLES,borderColor:BORDER_COLORS,fontStyle:FONT_STYLES}))if(Object.hasOwn(dict,v[k]))d[k]=v[k];d.cardOrient=['auto','portrait','landscape'].includes(v.cardOrient)?v.cardOrient:d.cardOrient;d.zoom=dClamp(v.zoom,1,2.5,d.zoom);for(const k of ['dx','dy'])d[k]=dClamp(v[k],-1,1,d[k]);d.rotate=[0,90,180,270].includes(Number(v.rotate))?Number(v.rotate):d.rotate;d.autoRotate=false;d.flipH=v.flipH===undefined?d.flipH:!!v.flipH;d.flipV=v.flipV===undefined?d.flipV:!!v.flipV;d.fit=v.fit==='cover'?'cover':'contain';d.margin=dClamp(v.margin,0,24,8);d.filmStrength=dClamp(v.filmStrength,0,100,d.filmStrength);d.filmGrain=dClamp(v.filmGrain,0,100,d.filmGrain);d.lutStrength=dClamp(v.lutStrength,0,100,d.lutStrength);d.lutId=typeof v.lutId==='string'?v.lutId.slice(0,200):d.lutId;d.adjustments=cleanGrade(v.adjustments||d.adjustments);d.dateStamp=v.dateStamp===true;d.texts=(Array.isArray(v.texts)?v.texts:[]).slice(0,12).filter(x=>x&&typeof x.text==='string').map(x=>({text:x.text.slice(0,100),x:dClamp(x.x,.02,.98,.5),y:dClamp(x.y,.02,.98,.85),size:dClamp(x.size,1.5,15,5),opacity:dClamp(x.opacity,10,100,100),font:Object.hasOwn(fonts,x.font)?x.font:'film',color:/^#[0-9a-f]{6}$/i.test(x.color)?x.color:'#ffffff'}));return d;}

// One small crop per strip. Bake the current framing, grade and LUT just once.
// Style thumbnails then differ only by the film stock, just like a tap on the strip.
function makeFilmPreview(r,mode,edge=174){
 const f=filmOf(r),native=mode===f.native;
 const w=native?f.imgW:f.imgH,h=native?f.imgH:f.imgW;
 const ppi=edge*25.4/Math.max(w,h);
 const deg=effectivePhotoRotation(r,w,h,mode);
 const angle=r.autoRotate?((r.rotate||0)-deg+360)%360:0;
 const base=document.createElement('canvas');
 base.width=Math.round(w*ppi/25.4);base.height=Math.round(h*ppi/25.4);
 const old=[ctx,renderPpi,calibration];
 try{
  ctx=base.getContext('2d',{willReadFrequently:true});renderPpi=ppi;
  calibration={scale:1,dx:0,dy:0,angle:0};
  coverImage({...r,filmPreset:'original'},0,0,w,h,mode);
 }finally{[ctx,renderPpi,calibration]=old;}
 function paint(canvas,key){
  const rec={...r,filmPreset:key},mix=clamp01((r.filmStrength??75)/100);
  const quarter=angle%180!==0;
  canvas.width=quarter?base.height:base.width;
  canvas.height=quarter?base.width:base.height;
  const oldCtx=ctx,oldPpi=renderPpi;
  const c=canvas.getContext('2d');
  c.save();
  try{
   ctx=c;renderPpi=ppi;
   c.translate(canvas.width/2,canvas.height/2);c.rotate(angle*Math.PI/180);
   c.translate(-base.width/2,-base.height/2);
   c.filter=filmFilter(rec);c.drawImage(base,0,0);c.filter='none';
   if(printTone(rec)){
    c.save();c.resetTransform();
    const im=c.getImageData(0,0,canvas.width,canvas.height);
    applyPrintTone(im.data,key,mix);
    c.putImageData(im,0,0);c.restore();
   }
   filmAtmosphere(rec,0,0,w,h);
  }finally{ctx=oldCtx;renderPpi=oldPpi;c.restore();}
 }
 return {base,paint};
}
function recommendFilm(r){
 const {base}=makeFilmPreview(r,sharedFrameMode(r),48);
 const pixels=base.getContext('2d').getImageData(0,0,base.width,base.height).data;
 let n=0,shadow=0,light=0,green=0,chroma=0;
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<128)continue;
  const a=pixels[i],b=pixels[i+1],c=pixels[i+2],y=gradeLuma(a,b,c);
  n++;if(y<65)shadow++;if(y>210)light++;
  if(b>a+12&&b>c+5)green++;
  chroma+=Math.max(a,b,c)-Math.min(a,b,c);
 }
 base.width=base.height=1;
 if(n&&chroma/n<9)return ['silver',100,'画面色彩较少，突出明暗层次'];
 if(shadow>n*.4&&light<n*.18)return ['mist',60,'暗部较多，轻提阴影'];
 if(shadow>n*.16&&light>n*.12)return ['dusk',65,'明暗反差大，分开冷暖层次'];
 if(green>n*.24)return ['forest',65,'绿色较多，柔化植被色彩'];
 if(light>n*.3)return ['mist',80,'亮部较多，柔化高光'];
 return ['warm',65,'中间调为主，保留暖色细节'];
}
let favorite54=[],presets54=[];try{favorite54=JSON.parse(testStorage86.getItem('ifs_digital_favorites54')||'[]').filter(x=>Object.hasOwn(FILM_LOOKS,x));presets54=JSON.parse(testStorage86.getItem('ifs_digital_presets54')||'[]').filter(x=>x&&typeof x.name==='string'&&x.style&&typeof x.style==='object').slice(0,12);}catch(e){}
function persist54(){try{testStorage86.setItem('ifs_digital_favorites54',JSON.stringify(favorite54));testStorage86.setItem('ifs_digital_presets54',JSON.stringify(presets54));return true;}catch(e){return false;}}
