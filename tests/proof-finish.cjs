// A reproducible contact sheet. Each card is cropped from a real 300 PPI
// PNG download, with no scaling or colour processing until page composition.
'use strict';
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {studio}=require('./studio-dom.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

// Synthetic scene with smooth gradients, saturated accents, fine edges and deep shadows.
function coast(){
 const c=createCanvas(690,930),g=c.getContext('2d');
 let seed=1043;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function wash(top,bottom,stops){
  const p=g.createLinearGradient(0,top,0,bottom);
  stops.forEach(([t,color])=>p.addColorStop(t,color));return p;
 }
 function path(color,pts){
  g.fillStyle=color;g.beginPath();
  for(const [x,y] of pts)g.lineTo(x,y);
  g.closePath();g.fill();
 }
 g.fillStyle=wash(0,530,[[0,'#466e83'],[.37,'#9db6b7'],[.66,'#efcda7'],[.9,'#fcaa72'],[1,'#ee825d']]);
 g.fillRect(0,0,690,540);
 const glow=g.createRadialGradient(433,341,54,433,341,250);
 glow.addColorStop(0,'#ffbb70ad');glow.addColorStop(1,'#ff946000');g.fillStyle=glow;g.fillRect(0,0,690,530);
 g.fillStyle='#fff1c2';g.beginPath();g.arc(433,341,64,0,Math.PI*2);g.fill();
 for(let j=0;j<16;j++){
  const x=rand()*820-150,y=150+rand()*242;
  for(let i=0;i<16;i++){
   const k=rand();g.fillStyle='rgba(255,224,191,.085)';
   g.beginPath();g.ellipse(x+k*140,y+Math.sin(k*13)*4+rand()*6,rand()*110,rand()*3+.5,-.04,0,Math.PI*2);g.fill();
  }
 }
 function ridge(color,anchor,y){
  const pts=[];
  for(let j=1;j<anchor.length;j++){
   const [a,b]=anchor[j-1],[x,h]=anchor[j];
   for(let k=a;k<x;k+=2)pts.push([k,b+(h-b)*(k-a)/(x-a)+3*Math.sin(k/7)+1.2*Math.cos(k/4)+rand()*4]);
  }
  path(color,[...pts,[anchor.at(-1)[0],y],[anchor[0][0],y]]);
 }
 ridge('#b38878',[[0,402],[144,347],[213,398],[296,388],[373,450],[459,413],[588,473],[690,428]],540);
 ridge('#876c68',[[0,439],[70,462],[123,416],[280,472],[360,440],[468,486],[555,460],[690,380]],540);
 ridge('#435761',[[0,471],[115,440],[224,470],[300,506],[451,522],[565,469],[690,431]],540);
 g.fillStyle=wash(525,930,[[0,'#e6a673'],[.22,'#889994'],[.64,'#3c7281'],[1,'#133944']]);g.fillRect(0,525,690,405);
 for(let j=0;j<3800;j++){
  const x=rand()*690,y=525+rand()*405,u=(y-525)/405;
  const lit=Math.abs(x-433+Math.sin(y/28)*10)<(25+70*u)*rand();
  g.fillStyle=lit?'rgba(255,219,155,.7)':rand()>.48?'#29445238':'#e4dcc427';
  g.fillRect(x,y,(rand()+.12)*(11+33*u),.4+rand()*(1.4+u*2));
 }
 ridge('#23444b',[[0,360],[78,421],[120,492],[200,527],[292,550]],558);
 ridge('#263945',[[537,565],[574,552],[627,520],[690,498]],568);
 for(const [x,y,scale] of [[141,236,1],[176,206,.68],[213,218,.48]]){
  g.save();g.translate(x,y);g.scale(scale,scale);g.strokeStyle='#253a45';g.lineWidth=2.7;
  g.beginPath();g.moveTo(-17,-5);g.quadraticCurveTo(-4,-4,0,3);g.quadraticCurveTo(5,-7,16,-8);g.stroke();g.restore();
 }
 g.fillStyle='#162e37';g.fillRect(277,542,3,165);
 path('#fbebcd',[[274,554],[274,688],[194,688]]);
 path('#d66a43',[[284,572],[340,686],[284,686]]);
 path('#1f3038',[[181,698],[351,698],[328,716],[206,716]]);
 path('#f1c493',[[187,698],[345,698],[341,701],[191,701]]);
 for(let i=0;i<96;i++){
  g.fillStyle=i%4?'#172f3c4f':'#f0d19d5c';const y=719+rand()*87;
  g.fillRect(260+(rand()-.5)*(805-y)*1.6,y,rand()*32,1+rand()*3);
 }
 ridge('#18323a',[[0,844],[92,862],[148,898],[249,930]],937);
 ridge('#102731',[[401,931],[526,879],[569,846],[620,831],[690,768]],937);
 return new File([c.toBuffer('image/png')],'coast.png',{type:'image/png',lastModified:1700000000000});
}
async function proof(source='offline-test/index.html',target='dist/qa/finish.jpg',sampleDir){
 const {api,$,flush,downloads,env}=studio(source,390,844);
 await flush();
 $('#cardOrientMode').value='portrait';$('#cardOrientMode').dispatchEvent(new env.Event('change'));
 $('#outputPpi').value='300';$('#cropMarks').checked=false;
 await api.importPhotos([coast()]);await flush();
 const cases=[
  ['original','classic','white','原图','经典日期戳',null],
  ['mist','darkroom','cream','晨雾负片','复古暗房','沿海公路   /   Seaside'],
  ['dusk','cinema','black','暮色电影','电影剧照','AFTERGLOW'],
  ['silver','minimal','white','银影黑白','极简标题',null]
 ];
 const apply=(r,index)=>{
  const [filmPreset,frameStyle,borderColor,,,frameTitle]=cases[index];
  Object.assign(r,{date:'2026.12.14',captionText:'暮色中的一叶帆',captionMode:'title',frameStyle,frameTitle,borderColor,
   filmPreset,filmStrength:100,filmGrain:18,numberReplacement:index===1?'geo_sea':'none',stamp66:{title:'海边',subtitle:'BLUE HOUR'}});
 };
 const c=createCanvas(1080,1810),g=c.getContext('2d');
 g.fillStyle='#181a1c';g.fillRect(0,0,c.width,c.height);
 const label=(str,x,y,size,ink,weight=400)=>{
  g.fillStyle=ink;g.font=weight+' '+size+'px "Noto Sans CJK SC",sans-serif';g.fillText(str,x,y);
 };
 label('Instant Film Studio',58,78,48,'#f4ede1',700);
 label('06    /    同一张合成样片的四种打印效果',60,129,27,'#d4b899');
 for(const [index,[,,,look,frame]] of cases.entries()){
  apply(api.selected,index);
  api.draw();
  await api.exportPNG();await flush();
  const file=downloads.pop();assert.ok(file,$('#message').textContent);
  const page=await loadImage(Buffer.from(await file.blob.arrayBuffer()));
  const {x,y,w,h}=api.cards[0],s=300/25.4;assert.equal(w,54);assert.equal(h,86);
  const left=60+index%2*500,top=176+Math.floor(index/2)*805;
  g.drawImage(page,Math.round(x*s),Math.round(y*s),Math.round(w*s),Math.round(h*s),left,top,460,733);
  label(look,left,top+779,29,'#f4e8d4',700);
  label(frame,left+209,top+779,25,'#bcbabb');
 }
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,c.toBuffer('image/jpeg',94));
 if(!sampleDir)return;
 // Start from clean storage: the editable example should include no test job history.
 const app=studio(source,390,844);
 await app.flush();
 const field=id=>app.$('#'+id);
 const set=(id,value)=>{field(id).value=value;field(id).dispatchEvent(new app.env.Event('change'));};
 const output=async name=>{
  await app.flush();
  const item=app.downloads.pop();assert.ok(item,field('message').textContent);
  const bytes=Buffer.from(await item.blob.arrayBuffer());
  fs.writeFileSync(path.join(sampleDir,name),bytes);return item.blob;
 };
 fs.mkdirSync(sampleDir,{recursive:true});
 set('cardOrientMode','portrait');set('paperType','4r');set('outputPpi','300');
 field('projectName').value='暮色中的一叶帆 · 胶片与相框';
 field('cropMarks').checked=true;
 const sample=coast();
 const files=cases.map(([key])=>new File([sample],key+'.png',{type:'image/png',lastModified:sample.lastModified}));
 await app.api.importPhotos(files);await app.flush();
 cases.forEach((_,i)=>apply(app.api.records[i],i));
 app.api.draw();await app.flush();
 assert.equal(app.api.layout.count,2);
 await app.api.exportProject(true);
 const project=await output('Coast-R6.ifsproj');
 assert.equal(await app.api.importProject(project),true,field('projectStatus').textContent);
 await app.flush();
 assert.deepEqual(Array.from(app.api.records.filter(r=>r.file),r=>r.filmPreset),cases.map(c=>c[0]));
 for(const key of ['4r','a4']){
  set('paperType',key);await app.flush();
  assert.equal(app.api.cards.filter(Boolean).length,key==='4r'?2:4);
  for(const c of app.api.cards.filter(Boolean))assert.ok(c.w===54&&c.h===86);
  assert.equal(field('cropMarks').checked,true);
  await app.api.exportPDF();
  await output('Coast-'+key.toUpperCase()+'-300ppi.pdf');
 }

}
if(require.main===module)proof(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={coast};
