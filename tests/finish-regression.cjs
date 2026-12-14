'use strict';
// All tests use the built entry point, generated files and the application's export handlers.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {inflateSync}=require('node:zlib');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {studio,photo}=require('./studio-dom.cjs');
const {coast}=require('./proof-finish.cjs');

const dock=k=>'.canvasDock76 [data-tool76='+k+']';
const look=k=>'#pFilmThumbs54 [data-look='+k+']';
const ink=canvas=>canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
async function setup(files=[coast()]){
 const app=studio('offline-test/index.html',375,667);
 const {api,$,flush,env}=app;
 await flush();
 $('#outputPpi').value='300';
 await api.importPhotos(files);await flush();
 app.click=async query=>{
  const b=$(query);
  assert.ok(b&&!b.disabled&&!b.hidden,query);
  b.click();await flush();
 };
 app.select=async (query,value)=>{
  const b=$(query);b.value=value;
  b.dispatchEvent(new env.Event('change',{bubbles:true}));await flush();
 };
 app.exportBytes=async format=>{
  await api['export'+format]();await flush();
  const item=app.downloads.pop();
  assert.ok(item,$('#message').textContent);
  return Buffer.from(await item.blob.arrayBuffer());
 };
 return app;
}
async function pngPixels(bytes){
 const image=await loadImage(bytes),canvas=createCanvas(image.width,image.height);
 canvas.getContext('2d').drawImage(image,0,0);
 return canvas;
}
function pdfPixels(bytes){
 const m=/\/Subtype \/Image \/Width (\d+) \/Height (\d+) [^\n]*\/FlateDecode \/Length (\d+) >>\nstream\n/.exec(bytes.toString('latin1'));
 assert.ok(m,'missing lossless image');
 const start=m.index+m[0].length;
 const rgb=inflateSync(bytes.subarray(start,start+Number(m[3])));
 assert.equal(rgb.length,Number(m[1])*Number(m[2])*3);
 return rgb;
}
function assertSilver(data,stride,left,top,right,bottom){
 let low=255,high=0,worst=0;
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const i=(y*stride+x)*4;
  worst=Math.max(worst,Math.abs(data[i]-data[i+1]),Math.abs(data[i+1]-data[i+2]));
  low=Math.min(low,data[i]);high=Math.max(high,data[i]);
 }
 assert.ok(worst<=1,'channel divergence '+worst);
 assert.ok(high-low>145,'expected shadows and highlights');
}
test('100% silver covers every quadrant of the rotated print, thumbnail, PNG and lossless PDF',async()=>{
 const {api,$,click,select,exportBytes}=await setup();
 await select('#cardOrientMode','landscape');
 Object.assign(api.selected,{filmStrength:100,filmGrain:18,flipH:true,zoom:1.13,dx:.25,dy:-.27});
 await click(dock('filter'));await click(look('silver'));
 const thumb=$(look('silver')+' canvas');
 assert.ok(!thumb.hidden&&thumb.width<thumb.height);
 assertSilver(ink(thumb),thumb.width,2,2,thumb.width-2,thumb.height-2);
 const png=await pngPixels(await exportBytes('PNG')),a=ink(png),card=api.cards[0];
 assert.equal(card.mode,'landscape');
 const px=n=>Math.round(n*300/25.4);
 assertSilver(a,png.width,px(card.x+8)+3,px(card.y+4)+3,px(card.x+70)-3,px(card.y+50)-3);
 const pdf=pdfPixels(await exportBytes('PDF'));
 assert.equal(a.length/4,pdf.length/3);
 const rgb=Buffer.allocUnsafe(pdf.length);
 for(let i=0,j=0;i<a.length;i+=4){rgb[j++]=a[i];rgb[j++]=a[i+1];rgb[j++]=a[i+2];}
 assert.ok(rgb.equals(pdf),'the lossless PDF and PNG page pixels must agree');
});

test('strip follows crop, grade and intensity, with unchanged buttons, favorites and compare',async()=>{
 const {api,$,all,flush,click}=await setup([coast(),photo(1,true)]);
 const r=api.selected;
 await click(dock('filter'));
 assert.equal(all('#pFilmThumbs54 button').length,16);
 const base=$(look('original')+' canvas'),silver=$(look('silver')+' canvas');
 const first=base.toDataURL();
 Object.assign(r,{zoom:1.7,dx:.85,flipV:true});api.draw();await flush();
 const crop=base.toDataURL();assert.ok(first!==crop);
 r.adjustments.exposure=-.6;api.draw();await flush();
 assert.ok(base.toDataURL()!==crop);
 const untreated=$('#sharedPhotoCanvas').toDataURL();
 await click(look('dusk'));
 const edited=$('#sharedPhotoCanvas').toDataURL();assert.ok(edited!==untreated);
 const compare=$('#pCompare54');
 compare.onkeydown({key:' ',preventDefault(){}});await flush();
 assert.ok($('#sharedPhotoCanvas').toDataURL()!==edited);
 compare.onkeyup({key:' ',preventDefault(){}});await flush();
 assert.ok($('#sharedPhotoCanvas').toDataURL()===edited);
 assert.equal(r.adjustments.exposure,-.6);assert.equal(r.filmPreset,'dusk');
 const range=$('#pStrength54');
 range.value='0';range.oninput({target:range});range.onchange();await flush();
 assert.ok(base.toDataURL()===silver.toDataURL());
 assert.ok($('#sharedPhotoCanvas').toDataURL()===untreated);
 assert.ok(base===$(look('original')+' canvas'));
 await click('#pExpand54');assert.equal($('#pExpand54').getAttribute('aria-expanded'),'true');
 await click('#pFav54');
 $('#pOnlyFav54').checked=true;$('#pOnlyFav54').onchange();await flush();
 assert.deepEqual(all('#pFilmThumbs54 button').map(b=>b.dataset.look),['dusk']);
 assert.equal(api.records[1].filmPreset,'original');
 await click('#pRecommend54');
 assert.ok(!$('#pOnlyFav54').checked);
 assert.ok($('#filmRecipe').textContent);
 assert.equal(all('#pFilmThumbs54 button').length,16);
});

test('long Chinese fields use all available space without replacing the caption or overlapping a stamp',async()=>{
 const {api,click,$,flush,all}=await setup([photo(2),photo(3)]);
 const r=api.selected;
 await click(dock('text'));
 const caption='山间的傍晚有风吹过，远处传来渡轮的汽笛声。把这段时光留给我们。';
 const header='从山岭到海湾的第一个清晨';
 const input=$('.currentPhotoSlot [data-captiontext]'),title=$('.currentPhotoSlot [data-frametitle]');
 input.value=caption;input.oninput();title.value=header;title.oninput();await flush();
 assert.equal(r.captionMode,'title');assert.equal(r.captionText,caption);
 assert.equal($('.currentPhotoSlot [data-captionmode]').value,'title');
 const canvas=$('.bandLoupe canvas');
 assert.equal(canvas.hidden,false);
 const unstamped=canvas.bandPlan.rows[0].w;
 r.numberReplacement='geo_sea';r.stamp66={title:'一叶帆',subtitle:'沿海公路的终点站'};
 api.draw();await flush();
 const stamped=canvas.bandPlan;
 assert.ok(stamped.rows[0].w<unstamped);
 assert.equal(stamped.stamp.rows.map(o=>o.text).join(''),'一叶帆沿海公路的终点站');
 await click(dock('frame'));
 for(const [k,width] of Object.entries({mini:54,square:72,wide:108,go:53.9,itype:88.47,sx70:88.9})){
  await click('#filmButtons [data-key='+k+']');
  const buttons=all('#frameEditor110 .frameChoice110');
  assert.equal(buttons.length,8);
  for(const b of buttons){
   const L=b.querySelector('canvas').bandPlan;
   const style=b.dataset.frame110;
   assert.ok(L.stamp.x+L.stamp.w<=width-L.pad+1e-6&&L.stamp.h>0);
   assert.ok(L.stamp.y>=L.top-1e-6&&L.stamp.y+L.stamp.h<=L.bottom+1e-6);
   for(const [i,row] of L.rows.entries()){
    const prev=L.rows[i-1];
    assert.ok(row.y>=(prev?prev.y+prev.h:L.top)-1e-6);
    assert.ok(row.y+row.h<=L.bottom+1e-6);
    assert.ok(row.x>=L.pad&&row.w>0&&row.x+row.w<L.stamp.x);
   }
   const text=L.rows.map(l=>l.text).join('');
   assert.ok(text.includes(r.date));
   if(style==='dateonly')assert.equal(text,r.date);
   else assert.ok(text.includes(header)&&text.includes(caption),k+' / '+style);
  }
 }
 await click('#filmButtons [data-key=zink20]');
 assert.ok($('.frameBank110').hidden);
 await click(dock('font'));assert.ok(canvas.hidden);
 assert.match($('.bandLoupe p').textContent,/无边框/);
 assert.equal(api.records[1].captionText,'');
});

test('different Chinese captions generate distinct glyphs in classic, cinema and minimal; font changes stay local',async()=>{
 const {api,$,click,flush}=await setup([photo(0),photo(1)]);
 const r=api.selected;
 await click(dock('font'));
 const c=$('.bandLoupe canvas');
 for(const style of ['classic','cinema','minimal']){
  Object.assign(r,{frameStyle:style,captionMode:'title',captionText:'山海'});
  api.draw();await flush();
  const mountain=c.toDataURL();
  r.captionText='花月';api.draw();await flush();
  assert.ok(mountain!==c.toDataURL(),'missing or identical glyphs in '+style);
 }
 const btn='.currentPhotoSlot .fontBank82 [data-value82=mono]';
 await click(btn);
 assert.equal(r.fontStyle,'mono');
 assert.equal(api.records[1].fontStyle,'auto');
 assert.equal($(btn).getAttribute('aria-pressed'),'true');
 assert.equal(c.bandPlan.t.key,'mono');
 assert.equal($(btn+' canvas').bandPlan.rows[0].text,'花月');
});

test('new looks, stamp and manual type settings survive a full project round-trip pixel for pixel',async()=>{
 const {api,$,downloads,flush,exportBytes}=await setup([coast(),photo(0),photo(2)]);
 for(const [i,style] of ['mist','dusk','silver'].entries()){
  Object.assign(api.records[i],{filmPreset:style,filmStrength:80+i*10,filmGrain:12+i,
   frameStyle:['archive','diary','darkroom'][i],borderColor:i===0?'cream':'white',fontStyle:i===1?'hand':'serif',
   frameTitle:'晴天 / Coast',captionMode:'title',captionText:'山海之间',numberReplacement:'geo_sea',
   stamp66:{title:'小岛',subtitle:'黄昏码头'}});
 }
 api.draw();await flush();
 const before=await exportBytes('PNG');
 await api.exportProject(true);await flush();
 const project=downloads.pop().blob;
 api.records[0].filmPreset='original';
 assert.equal(await api.importProject(project),true,$('#projectStatus').textContent);
 await flush();
 assert.deepEqual(Array.from(api.records.filter(r=>r.file),r=>r.filmPreset),['mist','dusk','silver']);
 assert.equal(api.records[0].stamp66.subtitle,'黄昏码头');
 assert.equal(api.records[0].frameTitle,'晴天 / Coast');
 assert.ok(before.equals(await exportBytes('PNG')));
});

test('removing the last photo and importing again repopulates the film strip',async()=>{
 const {api,all,$,click,flush}=await setup([photo(1)]);
 await click(dock('filter'));await click('.thumbRemove110');
 await api.importPhotos([photo(3)]);await flush();await click(dock('filter'));
 assert.equal(all('#pFilmThumbs54 button').length,16);
 assert.ok(!$(look('silver')+' canvas').hidden);
});

test('small print advice selects the affected photo and correct tool without blocking a proof',async()=>{
 const {api,$,click,flush}=await setup([photo(0),photo(1),photo(2),photo(3)]);
 const r=api.records[3];
 Object.assign(r,{frameStyle:'label',frameTitle:'后来我们乘船去了很远的海岛'.repeat(4),captionMode:'title',
  captionText:'收藏我们的旅行纪念'.repeat(5),numberReplacement:'geo_sea',
  stamp66:{title:'云间漫步'.repeat(6),subtitle:'初夏的海岸线'.repeat(6)}});
 api.draw();await flush();
 await click('.canvasSave76');
 assert.match($('#visitSmallType').textContent,/第 4 张印戳/);
 assert.ok(!$('#pdfBtn').disabled&&!$('#proofPdfBtn').disabled);
 await click('#visitSmallType');
 assert.equal(api.selected,r);assert.equal($('#workflowScroll').dataset.tool76,'stamp');
 assert.match($('.bandLoupe p').textContent,/很小/);
 r.stamp66={title:'海'};api.draw();await flush();
 await click('.canvasSave76');await click('#visitSmallType');
 assert.equal(api.selected,r);assert.equal($('#workflowScroll').dataset.tool76,'text');
 r.frameTitle='海岛';r.captionText='海岸线';api.draw();await flush();
 await click('.canvasSave76');
 assert.ok($('#visitSmallType').hidden);
});
