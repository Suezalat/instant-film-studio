// V2 camera. Only the foreground is painted; the original ambient wall and
// the three native controls remain in the live document.
async function initPaperWelcome(home,coverURL){
 if(!document.fonts || !coverURL || !home || !window.CanvasRenderingContext2D)return;
 const cv=document.createElement('canvas'),g=cv.getContext('2d');
 if(!g || !g.roundRect)return;
 cv.id='paperStage';cv.tabIndex=0;cv.setAttribute('role','button');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scroll=document.getElementById('workflowScroll');
 const isHome=()=>scroll.classList.contains('empty75')&&!records.some(r=>r.file);
const PI=Math.PI,TAU=PI*2,rad=PI/180;
const clamp=u=>Math.max(0,Math.min(1,u)),lerp=(a,b,u)=>a+(b-a)*u;
function ease(t,a,b){let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
function smooth(t,a,b){let x=clamp((t-a)/(b-a));return x*x*x*(x*(x*6-15)+10)}
function out(t,a,b){return 1-(1-clamp((t-a)/(b-a)))**3}
let seed=173,rand=()=>((seed=seed*16807%2147483647)/2147483647);
function rect(c,x,y,w,h,k,r=0){c.fillStyle=k;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function arc(c,x,y,r,k,w=0,a=0,b=TAU){c.beginPath();c.arc(x,y,r,a,b);if(!w){c.fillStyle=k;c.fill()}else{c.strokeStyle=k;c.lineWidth=w;c.stroke()}}
function grad(gr,...stops){stops.forEach((q,i)=>Array.isArray(q)?gr.addColorStop(...q):gr.addColorStop(i/(stops.length-1),q));return gr}
const textRuns=new Map();
function stampText(c,str,x,y,size,f,col,track=0,align="center"){
 c.fillStyle=col;c.font=size+'px '+f;c.textAlign=align;c.textBaseline='middle';
 if(!track){c.fillText(str,x,y);return}
 const key=c.font+'|'+str;
 let run=textRuns.get(key);
 if(!run){
  const chars=Array.from(str),widths=chars.map(ch=>c.measureText(ch).width);
  run={chars,widths,width:widths.reduce((a,b)=>a+b,0)};
  textRuns.set(key,run)
 }
 const len=run.width+(run.chars.length-1)*track;
 let p=x-(align==='center'?len*.5:align==='right'?len:0);c.textAlign='left';
 for(let i=0;i<run.chars.length;i++){c.fillText(run.chars[i],p,y);p+=run.widths[i]+track}
}
function layer(w,h,r,paint){const a=document.createElement('canvas');a.width=w*r;a.height=h*r;const c=a.getContext('2d');c.scale(r,r);paint(c,r);return a}
function tile(sz,alpha){return layer(sz,sz,1,(c)=>{let m=c.createImageData(sz,sz);for(let i=0;i<m.data.length;i+=4){let x=rand();m.data[i]=m.data[i+1]=m.data[i+2]=x>.5?255:0;m.data[i+3]=Math.abs(x-.5)*2*alpha}c.putImageData(m,0,0)})}
function grain(c,x,y,w,h,tex,n=3){
 c.save();c.translate(x,y);c.scale(1/n,1/n);rect(c,0,0,w*n,h*n,c.createPattern(tex,'repeat'));c.restore()
}
function cover(c,img,x,y,w,h){let a=img.width,b=img.height,s=Math.max(w/a,h/b);c.drawImage(img,(a-w/s)*.5,(b-h/s)*.5,w/s,h/s,x,y,w,h)}

let cam={},shadow,camShadow,print,brand,seal,host,thumb,dateMark;
const loadImg=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
async function buildImages(){
 // Yield between one-off texture passes; preserve the seeded grain sequence.
 const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
 const paperTex=tile(399,14);
 await pause();
 const filmTex=tile(404,22);
 await pause();
 shadow=layer(460,560,2,(c,r)=>{c.shadowColor='#000d';c.shadowBlur=29*r;c.shadowOffsetY=20*r;rect(c,80,85,300,390,'#111')});
 camShadow=layer(1040,940,1,(c)=>{c.shadowColor='#000d';c.shadowBlur=58;c.shadowOffsetY=36;rect(c,170,196,700,550,'#101010',64)});
 // Transparent gutters let rotated edges interpolate to zero alpha.
 print=layer(304,394,3,(c)=>{
   c.translate(2,2);
   rect(c,0,0,300,390,grad(c.createLinearGradient(48,0,210,390),'#fffdf7','#f7f2e7','#ece6d7'),2);
   rect(c,1,1,298,386,grad(c.createLinearGradient(0,0,300,380),'#fffdf5','#f1ede2'),1);
   rect(c,12.3,12.3,275.4,275.4,'#c5bba8',1.25);
   grain(c,0,0,300,390,paperTex);
   rect(c,19,335,146,.6,'#4d392945')
 });
 seal=layer(112,70,4,(c,r)=>{
   const ink='#ac3928';c.strokeStyle=ink;c.lineWidth=1.7;c.beginPath();c.roundRect(7,10,98,50,3);c.stroke();
   c.lineWidth=.66;c.strokeRect(10,13,92,44);
   stampText(c,'意见反馈',56,29,15,'IFSPhotoHei',ink,2.2);
   rect(c,16,41,80,.7,ink);
   stampText(c,'FEEDBACK',56,49,8,'monospace',ink,2.4);
   c.globalCompositeOperation='destination-out';
   for(let n=0;n<4200;n++){c.globalAlpha=.16+.8*rand();rect(c,rand()*112,rand()*70,rand()*.87,rand()*.92,'#000')}
 });
 brand=layer(250,86,4,c=>{
  stampText(c,'拾光印社',125,32,32,'IFSPhotoSong','#30241d',4.8);
  stampText(c,'INSTANT FILM STUDIO',125,62,8,'Arial, sans-serif','#3e3023',1.72);
 });
 makeThumb(coverPhoto,filmTex)
}
function makeThumb(source,filmTex){
 thumb=layer(278,278,3,(c)=>{
  c.translate(2,2);
  cover(c,source,0,0,274,274);
  rect(c,0,0,274,274,grad(c.createLinearGradient(0,0,0,274),'#fff4deb0',[.33,'#ffeccf46'],[.58,'#120a0000'],'#170f0ab0'));
  grain(c,0,0,274,274,filmTex);
 });
}
function paper(t,x,y,scale,tilt,clipH=405){
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(scale,scale);g.translate(-150,-195);
 if(clipH<400){g.beginPath();g.rect(-80,-88,460,88+clipH);g.clip()}
 g.globalAlpha=ease(t,2.18,2.66)*.8;g.save();
 // The opaque paper covers the middle of its own shadow.
 if(clipH>=400){g.beginPath();g.rect(-82,-87,464,564);g.rect(5,5,290,380);g.clip('evenodd')}
 g.drawImage(shadow,-80,-85,460,560);g.restore();g.globalAlpha=1;
 g.drawImage(print,-2,-2,304,394);
 // The emulsion wakes up from slate through pale gold.
 let d=ease(t,2.55,4.99),b=ease(t,3.28,5.02);
 g.save();g.translate(13,13);
 rect(g,0,0,274,274,grad(g.createLinearGradient(20,0,150,274),'#454b48','#242728','#151a1e'));
 if(d>0){g.globalAlpha=d;g.drawImage(thumb,-2,-2,278,278)}
 if(d>0&&d<1){g.globalAlpha=Math.sin(d*PI)*.48;rect(g,0,0,274,274,'#eedcbb')}
 if(b<1){g.globalAlpha=1-b;rect(g,0,0,274,274,grad(g.createLinearGradient(0,0,0,274),'#fff5e229','#16242bab'))}
 if(t<=4.41){g.restore();g.restore();return}
 g.globalAlpha=1;
 const a=ease(t,4.41,5.27);g.globalAlpha=a;g.drawImage(brand,12,3+7*(1-a),250,86);
 g.globalAlpha=ease(t,4.83,5.31);g.shadowBlur=2;g.shadowColor='#000a';
 if(t>4.83)stampText(g,dateMark,261,259,10.1,'monospace','#ffd59f',1.05,'right');g.shadowBlur=0;
 if(!playing){
 g.translate(137,201);g.globalAlpha=1;
 g.shadowBlur=19;g.shadowOffsetY=5;g.shadowColor='#21170e66';rect(g,-76,-22,152,44,'#fff4df',6);
 g.shadowColor='transparent';rect(g,-48,-.78,14,1.56,'#34241c');rect(g,-41.78,-7,1.56,14,'#34241c');
 stampText(g,'导入照片',12,-.4,15.5,'IFSPhotoHei','#33251b',1.8);
 }
 g.restore();
 if(t<=4.84){g.restore();return}
 const ink=ease(t,4.84,5.49);g.globalAlpha=ink;
 stampText(g,'把照片做成拍立得',92,314,15,'IFSPhotoSong','#382e23',1.44);
 if(t<=5.28){g.restore();return}
 g.globalAlpha=ease(t,5.28,5.73);
 g.strokeStyle='#5c544a';g.lineWidth=1.25;arc(g,50,358,8.55,'#645545',1.08);
 g.beginPath();g.moveTo(48,354);g.lineTo(48,362);g.lineTo(54,358);g.closePath();g.fillStyle='#645545';g.fill();
 stampText(g,'重看引导',102,358,13.7,'IFSPhotoBody','#53493d',1.32);
 if(t<=5.64){g.restore();return}
 const a2=clamp((t-5.64)/.19),a3=ease(t,5.83,5.96);
 g.globalAlpha=a2;g.translate(232,338);g.rotate(-.099);let size=1.52-.58*a2+.06*a3;g.scale(size,size);
 g.drawImage(seal,-56,-35,112,70);g.restore()
}
// Each pose below is rendered from the same model. The front assembly includes
// a physical iris, travelling shutter release, an optical cap and lens baffles.
function poseAt(t){
 const f=Math.max(0,Math.round(t*30));
 const turn=f<28?'turn'+(4*Math.floor(f/4)):'front';
 const press=f>=33 && f<=60?(f<=50?'press33':'press51'):null;
 return {turn,press,f}
}
function drawCam(t,y,w,rot){
 const {turn,press,f}=poseAt(t),theta=f<28?29*rad*(1-f/28)**2*(1+1.4*f/28):0,el=rad*10+theta*.27;
 const S=800/7.2;
 const project=(x,d,z)=>[400+S*(x*Math.cos(theta)-d*Math.sin(theta)),360+S*((x*Math.sin(theta)+d*Math.cos(theta))*Math.sin(el)-z*Math.cos(el))];
 g.save();g.translate(0,y);g.rotate(rot);g.scale(w/800,w/800);g.translate(-400,-360);
 // Skip only the interior covered by every camera pose.
 g.save();g.beginPath();g.rect(-122,-112,1044,944);
 if(f<28)g.rect(66,165,668,410);else g.rect(60,110,680,510);
 g.clip('evenodd');g.drawImage(camShadow,-120,-110,1040,940);g.restore();
 if(f<28){
  const i=f%4;
  g.drawImage(cam[turn],i%2*800,Math.floor(i/2)*720,800,720,0,0,800,720);
 }else g.drawImage(cam.front,0,0,800,720);
 if(press){
  const img=cam[press];
  g.save();
  g.scale(800/1550,720/1395);
  // Limit the animated detail pass to moving parts of the mechanism.
  const cols=f<=50?3:2,i=f<=50?Math.min(f,47)-33:f-51;
  const sx=i%cols*462,sy=Math.floor(i/cols)*300;
  // Preserve original camera coordinates while sampling only the moving parts.
  g.save();g.beginPath();g.arc(278,850,102,0,TAU);g.clip();
  g.drawImage(img,sx,sy+69,162,162,170,742,216,216);g.restore();
  g.beginPath();g.arc(775,831,193,0,TAU);g.clip();
  g.drawImage(img,sx+162,sy,300,300,575,631,400,400);g.restore()
 }
 function flare(x,y,r,c1,c2){
   arc(g,x,y,r,grad(g.createRadialGradient(x,y,0,x,y,r),c1,[.32,c2],'#ffffff00'))
 }
 g.save();g.globalCompositeOperation='screen';
 const [lx,ly]=project(0,1.961,-.307),[vx,vy]=project(2.239,1.302,1.519);
 const travel=Math.cos(theta*2.25),luster=.12+.24*ease(t,.5,1.41)-.2*ease(t,1.5,2.44);
 g.save();g.translate(lx,ly);g.rotate(.11*Math.sin(theta*2));
 g.scale(Math.cos(theta),Math.cos(el));arc(g,0,0,93,'#ffffff00');g.clip();
 g.globalAlpha=luster+.06;
 flare(-29+15*(1-travel),-63,54,'#92d4f5a0','#5897c199');
 flare(33,36,44,'#ac79eb5f','#7c6e9d54');
 g.restore();
 g.save();g.translate(vx,vy);g.scale(Math.cos(theta),Math.cos(el));g.beginPath();g.roundRect(-41,-34,82,68,7);g.clip();
 g.rotate(-.55);const delta=55*Math.sin(theta)-4*ease(t,.72,1.38)+4*ease(t,1.62,2.24);
 rect(g,-70,-65,140,130,grad(g.createLinearGradient(-39+delta,-44,4+delta,29),'#e3faff65',[.38,'#90d8ec44'],[.395,'#366b7428'],'#19111800'));
 rect(g,-60,-20+delta,150,2,'#dfffff21');g.restore();
 const [sx,sy]=project(-2.31,1.486,-.485);
 flare(sx-13,sy-22,22,'#ffcc9275','#ff970928');
 const [dx,dy]=project(2.308,1.142,-1.55);
 g.globalAlpha=.56+.23*ease(t,.22,.81)-.43*ease(t,1.24,1.42)+.45*ease(t,1.94,2.25);
 flare(dx,dy,14,'#8affd56b','#67ffb834');
 g.restore();
 const flash=ease(t,1.42,1.54)-out(t,1.54,1.905);
 if(flash>0){
 g.globalAlpha=flash;
 rect(g,110,184,164,59,'#fffff5',8);
 flare(192,210,535,'#ffffff','#fff4d691');
 g.globalAlpha=flash*.72;flare(442,415,163,'#ffecc658','#ffd7ac24');
 }
 g.restore()
}
let W,H,lastW,lastH,lastD,previousBounds,lit=false;
function resize(){
 const w=home.clientWidth,h=home.clientHeight;
 if(!w||!h)return;
 // Budget pixels around the physical subject, not empty widescreen margins.
 const unit=Math.min(w/360,h/498,1.52),stageW=Math.min(w,Math.ceil(740*unit));
 const d=Math.min(Math.max(window.devicePixelRatio||1,1.5),3,Math.sqrt(3200000/(stageW*h)),4096/Math.max(stageW,h));
 if(lastW===w&&lastH===h&&lastD===d)return false;
 lastW=w;lastH=h;lastD=d;previousBounds=null;
 W=stageW/unit;H=h/unit;
 cv.style.width=stageW+'px';cv.style.left=(w-stageW)/2+'px';
 cv.width=Math.round(stageW*d);cv.height=Math.round(h*d);
 home.style.setProperty('--paper-unit',unit+'px');
 return true;
}
function paint(t){
 g.setTransform(cv.width/W,0,0,cv.height/H,cv.width/2,cv.height/2);g.imageSmoothingQuality='high';
 // Clear only pixels occupied by the previous pose. Include the entire
 // shadow layers, the moving paper, and the full viewport during flash.
 if(previousBounds){
  const [x,y,w,h]=previousBounds;
  g.clearRect(x,y,w,h)
 }
 let enter=out(t,0,.91),focus=smooth(t,.65,1.36)-smooth(t,1.6,2.27),kick=ease(t,1.52,1.59)-out(t,1.59,1.91);
 let lift=ease(t,1.77,2.22),feed=clamp((t-2.22)/1.82),u=feed*.52+ease(feed,0,1)*.48;
 let settle=smooth(t,3.98,5.12),leave=smooth(t,3.99,5.14),hm=ease(t,5.76,5.83)-out(t,5.83,6.09);
 // Keep both strap lugs and the shutter inside narrow portrait screens.
 const zoom=Math.min(99,Math.max(19,W*1.005-342));
 let cw=303+39*enter+zoom*focus-4*kick,ps=.812;
 let angle=(1-enter)*(-1.7)*rad+.006*Math.sin(4.9*t)*(1-lift);
 let py=lerp(-83,-166,u),slot=py+390*ps*u,cy=lerp(76*(1-enter)-20*focus+4*kick,(-83+272*cw/800),lift);
 if(t>=2.22)cy=slot+272*cw/800+(H/2+65)*leave;
 const half=t>2.22?Math.max(248,leave<1?cw*.69:0):cw*.69;
 const top=Math.min(leave<1?cy-cw*.64:Infinity,t>2.22?-310:Infinity);
 const bottom=Math.max(leave<1?cy+cw*.64:-Infinity,t>2.22?390:-Infinity);
 previousBounds=t>=1.42&&t<=1.905?[-W/2-2,-H/2-2,W+4,H+4]:[-half,top,2*half,bottom-top];
 if(leave<1)drawCam(t,cy,cw,angle);
 if(t>2.22){
   let pos=lerp(py+195*ps,0,settle)+1.6*hm;
   let rz=(-2*settle+.6*Math.sin(PI*settle)+.25*hm)*rad;
   paper(t,0,pos,lerp(ps,1,settle)+.012*Math.sin(PI*settle)-.006*hm,rz,feed>=1?405:u*390+.4)
   // A few millimetres of shade from the printer lip disappear as the sheet clears.
   const touch=ease(t,2.22,2.4)*(1-ease(t,4,4.22));
   if(touch>0){
     const length=Math.min(13,u*390*ps),ww=300*ps;
     g.save();g.globalAlpha=touch;
     rect(g,-ww*.5,slot-length,ww,length+.26,grad(g.createLinearGradient(0,slot-length,0,slot),'#2a160500',[.7,'#25150516'],[.93,'#1a121143'],'#0b0b0c99'));
     rect(g,-ww*.5,slot+.15,ww,.65,'#231d13ce');
     rect(g,-ww*.5,slot+1.14,ww,.34,'#fffceaaf');g.restore()
   }
 }
 const flash=ease(t,1.46,1.55)-out(t,1.55,1.88);
 if(flash>0||lit){home.style.setProperty('--camera-flash',String(flash*.735));lit=flash>0}
}
 let interacted=false,playing=false,frame=0,started=0,done,coverPhoto;
 let resolveReady;
 const ready=new Promise(resolve=>{resolveReady=resolve});
 const firstDone=()=>{if(!done){done=true;resolveReady()}};
 function fallback(){
  cancelAnimationFrame(frame);playing=false;
  home.classList.remove('paperActive','paperRolling');
  cam={};cv.remove();firstDone()
 }
 function finish(){
  cancelAnimationFrame(frame);playing=false;
  try{
   home.classList.remove('paperRolling');paint(7);
   cv.setAttribute('aria-label','重播相机动画');
   cam={};firstDone()
  }catch{fallback()}
 }
 function tick(now){
  if(!playing)return;
  const t=(now-started)/1000;
  if(t>=6.09||!isHome()||reduced.matches){finish();return}
  try{
   paint(Math.max(0,t));
   // Pose indices progress monotonically. Never keep a spent atlas alive.
   const f=Math.round(t*30);
   while(nextTurn<28&&f>=nextTurn+4){
    delete cam['turn'+nextTurn];nextTurn+=4
   }
   if(f>=51&&cam.press33)delete cam.press33;
   if(f>60&&cam.press51)delete cam.press51;
   if(t>=5.14&&cam.front)delete cam.front;
   frame=requestAnimationFrame(tick)
  }catch{fallback()}
 }
 let nextTurn=0;
 const atlases=['turn0','turn4','turn8','turn12','turn16','turn20','turn24','front','press33','press51'];
 // Images remain at their original resolution. Decode before first use
 // instead of synchronously decoding each sheet on its first visible frame.
 async function getPoses(){
  const pairs=await Promise.all(atlases.map(async key=>{
   const img=await loadImg('./camera-v3/'+key+'.webp');
   if(key==='turn0'&&img.decode)await img.decode().catch(()=>{});
   return [key,img]
  }));
  return Object.fromEntries(pairs)
 }
 const timeout=(ms)=>new Promise((_,reject)=>setTimeout(()=>reject(Error('Animation load timeout')),ms));
 function start(poses){
  cam=poses;playing=true;nextTurn=0;
  // Decode ahead of playback, releasing each finished sheet in tick().
  const warm=async()=>{
   for(const key of atlases.slice(1)){
    if(cam!==poses||!playing)break;
    const img=poses[key];
    if(img?.decode)await img.decode().catch(()=>{});
    await new Promise(resolve=>setTimeout(resolve,86))
   }
  };
  warm();
  home.classList.add('paperRolling');
  cv.setAttribute('aria-label','跳过相机动画');
  started=performance.now();tick(started);
 }
 const early=()=>{interacted=true};
 home.addEventListener('pointerdown',early,{once:true});
 home.addEventListener('keydown',early,{once:true});
 home.classList.add('paperLoading');
 const poses=reduced.matches?Promise.resolve(null):Promise.race([getPoses(),timeout(3500)]).catch(()=>null);
 try{
  const fonts=[['Song','拾光印社'],['Hei','导入照片'],['Body','重看引导']].map(([face,text])=>document.fonts.load('16px IFSPhoto'+face,text));
  [coverPhoto]=await Promise.race([Promise.all([loadImg(coverURL),...fonts]),timeout(2400)]);
  dateMark=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
  await buildImages();
  const assets=await poses;
  if(!isHome()||interacted)return;
  home.prepend(cv);home.classList.add('paperActive');
  resize();
  if(!W||!H){fallback();return}
  if(assets&&!reduced.matches)start(assets);else finish();
 }catch{fallback();return}finally{home.classList.remove('paperLoading')}
 let loading=false;
 async function replay(){
  if(playing){finish();return}
  if(loading||!isHome()||reduced.matches)return;
  loading=true;
  try{
   const assets=await Promise.race([getPoses(),timeout(3500)]);
   if(isHome()&&cv.isConnected&&document.getElementById('ifsOnboarding')?.hidden)start(assets)
  }catch{finish()}finally{loading=false}
 }
 home.addEventListener('click',ev=>{
  if(ev.target===home&&playing)finish()
 });
 cv.addEventListener('click',ev=>{
  if(playing){finish();return}
  const x=(ev.offsetX/cv.clientWidth-.5)*W,y=(ev.offsetY/cv.clientHeight-.5)*H;
  if(Math.abs(x)<150 && y>-195 && y<0)replay();
 });
 cv.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '||(playing&&e.key==='Escape')){e.preventDefault();replay()}
 });
 let fitFrame=0;
 const fit=()=>{
  if(fitFrame)return;
  fitFrame=requestAnimationFrame(()=>{
   fitFrame=0;
   if(cv.isConnected&&isHome()&&resize()&&!playing)finish()
  })
 };
 window.addEventListener('resize',fit);
 new MutationObserver(()=>{
  if(isHome()){fit();return}
  if(playing)finish();
  // The editor needs memory for the user's photos, not a hidden full-screen canvas.
  if(cv.width>1){cv.width=cv.height=1;lastW=lastH=0;previousBounds=null}
 }).observe(scroll,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden)finish()});
 return ready
}
