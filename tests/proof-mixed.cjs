// Generate an editable, synthetic print batch and actual-size PDF proofs.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const {studio}=require('./studio-dom.cjs');
const {coast}=require('./proof-finish.cjs');

// Asymmetric scenes make incorrect crop rotation visible in a physical proof.
function landscape(name,aspect,theme){
 const palettes=[
  ['#4b6c89','#fad5a6','#fff1d0','#b57156','#7a5146','#31384a','#202938'],
  ['#638890','#ffedd1','#e89e6b','#779798','#3f7378','#2d5359','#143a40'],
  ['#262b50','#ef987d','#ffe5cb','#a06173','#514065','#2e3050','#181d36'],
  ['#b0c6be','#fff8e5','#ed8060','#9ba887','#608069','#304f49','#172f30']
 ];
 const colors=palettes[theme],h=960,w=Math.round(h*aspect);
 const c=createCanvas(w,h),g=c.getContext('2d');
 const sky=g.createLinearGradient(0,0,0,h*.61);
 sky.addColorStop(0,colors[0]);sky.addColorStop(1,colors[1]);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 let seed=119*(theme+1);
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const sun=(theme===0||theme===3 ? .64 : .35)*w;
 g.fillStyle=colors[2];g.beginPath();g.arc(sun,h*.34,h*.103,0,Math.PI*2);g.fill();
 for(let i=0;i<42;i++){
  g.fillStyle='rgba(255,245,215,.08)';const x=random()*w,y=h*(.16+random()*.28);
  g.beginPath();g.ellipse(x,y,random()*w*.32,random()*4+.5,-.05,0,2*Math.PI);g.fill();
 }
 for(let k=0;k<4;k++){
  g.fillStyle=colors[3+k];g.beginPath();g.moveTo(0,h);
  for(let x=0;x<=w+3;x+=3){
   const u=x/w,offset=theme*7+k*1.8;
   const contour=.075*Math.sin(u*6+offset)+.022*Math.sin(u*22-offset)+.008*Math.cos(u*39+offset);
   g.lineTo(x,h*(.53+.108*k+contour-.07*Math.abs(u-.5))+random()*3);
  }
  g.lineTo(w,h);g.closePath();g.fill();
 }
 for(let i=0;i<5;i++){
  const x=w*(.38+random()*.3),y=h*(.18+.15*random()),z=9+random()*12;
  g.strokeStyle=colors[6];g.lineWidth=2.2;g.beginPath();g.moveTo(x-z,y-z*.4);
  g.quadraticCurveTo(x-z*.3,y-z*.3,x,y);g.quadraticCurveTo(x+z*.4,y-z*.55,x+z,y-z*.6);g.stroke();
 }
 return new File([c.toBuffer('image/png')],name+'.png',{type:'image/png',lastModified:1700000000000});
}
async function run(dir){
 fs.mkdirSync(dir,{recursive:true});
 const {api,$,downloads,flush,env}=studio();
 const set=(id,v)=>{$('#'+id).value=v;$('#'+id).dispatchEvent(new env.Event('change'));};
 const save=async name=>{
  await flush();
  const item=downloads.pop();assert.ok(item,$('#message').textContent);
  fs.writeFileSync(path.join(dir,name),Buffer.from(await item.blob.arrayBuffer()));return item.blob;
 };
 const data=[
  ['wide','远山初晓','darkroom','cream','original',0],
  ['mini','晚风与帆','classic','white','original',null],
  ['wide','落日之后','cinema','black','original',2],
  ['mini','薄雾里的山','minimal','white','mist',1],
  ['square','松风','diary','ivory','original',3],
  ['mini','暮色归航','darkroom','cream','dusk',null],
  ['go','山谷回声','minimal','white','silver',0],
  ['mini','水天一色','minimal','white','silver',null]
 ];
 await flush();set('paperType','a4');set('outputPpi','300');set('cardOrientMode','mixed');
 $('#cropMarks').checked=true;
 $('#projectName').value='山海之间 · 四种尺寸混印';
 await api.importPhotos(data.map(([k,title,,,,theme])=>theme===null?
  new File([coast()],title+'.png',{type:'image/png',lastModified:1700000000000}):
  landscape(title,k==='wide'?1.6:k==='mini' ? .75 : 1,theme)));
 await flush();
 data.forEach(([printSize,captionText,frameStyle,borderColor,filmPreset],i)=>{
  Object.assign(api.records[i],{printSize,frameStyle,borderColor,filmPreset,captionText,captionMode:'title',
   date:'2026.12.0'+(i+1),frameTitle:['FIRST LIGHT',null,'TWILIGHT',null,null,'SEASIDE',null,null][i]});
 });
 api.relayout();await flush();
 assert.equal(api.getPageCount(),1);
 await api.exportProject(true);const project=await save('Mixed-R7.ifsproj');
 assert.equal(await api.importProject(project),true);
 await flush();
 assert.deepEqual(Array.from(api.records.filter(r=>r.file),r=>r.printSize),data.map(x=>x[0]));
 for(const [key,count] of [['a4',1],['5r',4],['4r',5]]){
  set('paperType',key);await flush();
  const L=api.layout;assert.equal(api.getPageCount(),count);
  assert.equal(api.unsafePages().length,0);
  const pages=L.sheets.map((sheet,i)=>({
   gap:sheet.cards.actualGap,clearance:api.clearanceForPage(i).residualMin,
   cards:sheet.cards.map((c,j)=>({...c,key:sheet.records[j].printSize,index:sheet.records[j].slot}))
  }));
  console.log(JSON.stringify({key,w:L.PW,h:L.PH,pages}));
  if(key!=='4r'){
   await api.exportPDF();await save('Mixed-'+key.toUpperCase()+'-300ppi.pdf');
  }
 }
}
run(process.argv[2]||'dist/qa/mixed').catch(e=>{console.error(e);process.exitCode=1;});
