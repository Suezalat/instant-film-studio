'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {studio,photo}=require('../tests/studio-dom.cjs');

function jpegWithTime(date){
 // Little-endian EXIF with DateTimeOriginal in the Exif sub-IFD.
 const jpeg=createCanvas(64,80).toBuffer('image/jpeg');
 const app=Buffer.from('ffe1004845786966000049492a0008000000010069870400010000001a00000000000000010003900200140000002c00000000000000','hex');
 const segment=Buffer.concat([app,Buffer.from(date+'\0')]);
 segment.writeUInt16BE(segment.length-2,2);
 return new File([jpeg.subarray(0,2),segment,jpeg.subarray(2)],'exif.jpg',{type:'image/jpeg'});
}
test('local clock buckets, Sunday and malformed EXIF fallback',()=>{
 const src=fs.readFileSync(path.join(__dirname,'scene-stamps.js'),'utf8');
 const order=vm.runInNewContext(src.slice(src.indexOf('function sceneOrder'),src.indexOf('const STAMP_SECTIONS67'))+';sceneOrder');
 for(const [hour,first] of [[0,'night'],[5,'sunrise'],[9,'camera'],[11,'meal'],[14,'coffee'],[17,'sunset'],[19,'meal'],[22,'night']]){
  const list=order('2026:12:20 '+String(hour).padStart(2,'0')+':00:00');
  assert.equal(list[0],first);assert.equal(list[3],'weekend');assert.equal(new Set(list).size,15);
  assert.ok(!list.some(id=>['pin','compass','globe'].includes(id)));
 }
 assert.equal(order('2026-12-21T15:31:00+08:00')[0],'coffee');
 for(const time of ['',null,'2026:12:20','2026:02:30 12:11:00','2026:12:21 24:01:00','0000:00:00 00:00:00']){
  assert.equal(order(time).slice(0,3).join(','),'camera,friends,meal');
 }
});
test('More has one copy of help and feedback, with batch settings inside Batch',async()=>{
 const {$,all,api,flush}=studio('beta/index.html',375,740);await flush();
 await api.importPhotos([photo(1),photo(2)]);await flush();
 const dock=k=>$('.canvasDock76 [data-tool76='+k+']').click();
 dock('more');await flush();
 assert.deepEqual(all('.moreTools76 button').map(b=>b.textContent),['重看引导','意见反馈']);
 assert.ok($('#projectBox').hidden&&$('.guideHub75').hidden);
 for(const id of ['saveProject','projectImport','draftRestore'])assert.ok($('#draftPanel #'+id));
 dock('multi');await flush();
 assert.equal($('#workflowScroll').dataset.tool76,'copy');
 all('.multiPanel82 button').find(b=>b.textContent==='整批统一设置').click();await flush();
 assert.equal($('#workflowScroll').dataset.tool76,'batch');assert.ok($('#batchFold75').open);
 assert.ok($('#batchFold75 #scanDuplicates'));assert.ok($('#batchFold75 #stampBatch63'));
 assert.equal($('.multiPanel82').hidden,true);
 dock('multi');await flush();assert.equal($('#workflowScroll').dataset.tool76,'idle');
});
for(const width of [320,402,1280])test('recommendations, categories, landmarks and print stamps at '+width+'px',async()=>{
 const {$,all,api,flush,env,downloads}=studio('beta/index.html',width,760);await flush();
 await api.importPhotos([jpegWithTime('2026:12:20 12:37:00'),photo(0)]);await flush();
 $('.canvasDock76 [data-tool76=stamp]').click();await flush();
 const root='.currentPhotoSlot .stampFlow83 ',items=()=>all(root+'[data-stamp65]').map(b=>b.dataset.stamp65);
 const tab=name=>all(root+'.stampTabs83 button').find(b=>b.textContent===name).click();
 assert.equal(api.selected.takenAt,'2026:12:20 12:37:00');
 assert.deepEqual(items().slice(0,3),['geo_meal','geo_friends','geo_coffee']);
 assert.equal(api.selected.numberReplacement,'none');
 all('.photoThumb76')[1].click();await flush();
 assert.deepEqual(items().slice(0,3),['geo_camera','geo_friends','geo_meal']);
 assert.ok($('.currentPhotoSlot [data-choice46=stamp]').open);
 tab('分类');const sub=$(root+'select');assert.equal(sub.value,'日常与纪念');
 const chooseGroup=value=>{sub.value=value;sub.dispatchEvent(new env.Event('change'));};
 chooseGroup('地点与方位');assert.deepEqual(items(),['geo_pin','geo_compass','geo_globe']);
 chooseGroup('');assert.equal(items().length,new Set(items()).size);
 const canonical=all('.currentPhotoSlot [data-numberreplacement] option').map(x=>x.value)
  .filter(id=>id.startsWith('geo_')&&!['geo_post','geo_day','geo_rail','geo_road'].includes(id));
 assert.deepEqual(items().sort(),canonical.sort());
 tab('自定义');assert.equal(items().length,5);
 tab('搜索');const q=$(root+'input[type=search]');
 for(const [query,expected] of [['故宫','cn_palace'],['奶茶','geo_coffee'],['生日','geo_cake'],['日落','geo_sunset']]){
  q.value=query;q.dispatchEvent(new env.Event('input'));assert.equal(items()[0],expected);
 }
 tab('推荐');assert.equal(q.hidden,true);
 $(root+'[data-stamp65=geo_meal]').click();await flush();assert.equal(api.selected.numberReplacement,'geo_meal');
 assert.equal(api.records[0].numberReplacement,'none');
 await api.exportProject(true);await flush();const backup=downloads.pop();
 assert.ok(await api.importProject(backup.blob));await flush();
 assert.equal(api.records[1].numberReplacement,'geo_meal');
});
test('new vector motifs draw visible strokes inside the existing icon bounds',()=>{
 const src=fs.readFileSync(path.join(__dirname,'scene-stamps.js'),'utf8');
 const stamps=vm.runInNewContext(src.slice(0,src.indexOf('for (const [id,name'))+';lifeStamps');
 assert.equal(stamps.length,7);
 for(const [id,,,,d] of stamps){
  const g=createCanvas(280,200).getContext('2d');g.translate(20,20);g.scale(10,10);g.lineWidth=.8;g.lineJoin='round';g.stroke(new Path2D(d));
  const px=g.getImageData(0,0,280,200).data;let ink=0;
  for(let i=3;i<px.length;i+=4)if(px[i]){ink++;const x=(i>>2)%280,y=Math.floor(i/1120);assert.ok(x>=20&&x<260&&y>=20&&y<180,id);}
  assert.ok(ink>1000,id);
 }
});

for(const width of [320,375,402,1280])test('only the batch workspace offers multi-photo edits at '+width+'px',async()=>{
 const {$,all,api,flush}=studio('beta/index.html',width,760);await flush();
 const dock=async key=>{$('.canvasDock76 [data-tool76='+key+']').click();await flush();};
 await api.importPhotos([photo(0)]);await flush();
 await dock('multi');assert.equal($('.multiPanel82').hidden,true);
 await api.importPhotos([photo(1),photo(2)]);await flush();
 assert.equal(all('.canvasDock76 [data-tool76=multi]').length,1);
 assert.doesNotMatch(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),
  /批量套用尺寸|复制相框和边框颜色|将当前打印色彩应用到全部|套用本张风格到全部|obScopeRow/);
 for(const key of ['frame','crop','filter','stamp','text','font','more']){
  await dock(key);
  assert.equal($('#workflowScroll').dataset.tool76,key);
  assert.equal($('.multiPanel82').hidden,true);
  assert.equal($('#pApplyAll55,#quickAll,#batchColor62'),null);
  for(const id of ['applyAppearanceBatch','applyFrameStyleBatch','applyCaptionBatch','applyNumberBadgeBatch',
   'applyFilmBatch','resetFilmBatch','applyLutBatch','clearLutBatch','batchRotate90','batchFont105']){
   assert.ok($('#batchFold75 #'+id),key+' / '+id);
  }
 }
 assert.ok($('#pColor55 #pLutImport54')&&$('#lutPanel47 #lutUpload'));
 await dock('multi');
 assert.deepEqual(all('.batchEffect107 input').map(n=>n.value),['size','frame','border','look','grade','stamp','caption','font']);
 all('.multiPanel82 button').find(b=>b.textContent==='整批统一设置').click();await flush();
 assert.ok($('#batchFold75').open&&!$('#batchAppearance62').hidden);
 assert.ok($('#batchFold75 #filmBox')&&$('#batchFold75 #batchLutSelect'));
});

test('single-frame editing, batch cancel, apply, undo and manual target selection',async()=>{
 const {$,all,api,flush}=studio('beta/index.html',402,770);await flush();
 await api.importPhotos([photo(0),photo(1),photo(2)]);await flush();
 const dock=async key=>{$('.canvasDock76 [data-tool76='+key+']').click();await flush();};
 const btn=t=>all('.multiPanel82 button').find(n=>n.textContent===t);
 const choose=k=>{const e=all('.multiPanel82 input').find(n=>n.value===k);e.checked=true;e.onchange();};
 const [a,b,c]=api.records,prev=b.frameStyle;
 await dock('frame');all('[data-frame110]').find(n=>n.dataset.frame110!==a.frameStyle).click();await flush();
 assert.notEqual(a.frameStyle,prev);assert.equal(b.frameStyle,prev);
 await dock('multi');choose('frame');btn('全部其他照片').click();btn('取消 / 返回').click();await flush();
 assert.equal(b.frameStyle,prev);assert.equal(c.frameStyle,prev);
 await dock('multi');choose('frame');btn('全部其他照片').click();$('.batchFooter107 .primary').click();await flush();
 assert.equal(b.frameStyle,a.frameStyle);assert.equal(c.frameStyle,a.frameStyle);
 all('.photoThumb76')[1].click();await flush();assert.equal(api.selected,b);
 $('.canvasActions76 button').click();await flush();assert.equal(b.frameStyle,prev);assert.equal(c.frameStyle,a.frameStyle);
 await dock('multi');choose('frame');btn('手动选择照片').click();btn('全选目标').click();
 all('.photoThumb76')[2].click();await flush();assert.equal(all('.target82').length,1);
 $('.batchFooter107 .primary').click();await flush();
 assert.equal(a.frameStyle,prev);assert.notEqual(c.frameStyle,prev);
});

test('IFS-STAMP-012: exact variant search, intent ranking, legacy compatibility and text preservation',async()=>{
 const {$,all,api,flush,env,downloads}=studio('beta/index.html',402,760);await flush();
 await api.importPhotos([photo(0),photo(1),photo(2)]);await flush();
 $('.canvasDock76 [data-tool76=stamp]').click();await flush();
 const root='.currentPhotoSlot .stampFlow83 ';
 const tab=name=>all(root+'.stampTabs83 button').find(b=>b.textContent===name).click();
 const qInput=()=>$(root+'input[type=search]');
 const items=()=>all(root+'[data-stamp65]').map(b=>({key:b.dataset.stamp65,icon:b.dataset.icon65||'',name:b.getAttribute('aria-label'),pressed:b.getAttribute('aria-pressed')}));
 // 1. Seven variants reachable directly by exact name
 tab('搜索');
 for(const [name,fam,ik] of [
  ['定位图钉','geo_pin','pin_outline'],['定位十字','geo_pin','pin_target'],
  ['雪峰','geo_mountain','mountain_peak'],['海浪','geo_sea','coast_wave'],
  ['客机侧影','geo_plane','plane_side'],['蜿蜒道路','geo_car','road_curve'],['时钟','geo_calendar','date_clock']
 ]){
  qInput().value=name;qInput().dispatchEvent(new env.Event('input'));
  const first=items()[0];
  assert.equal(first.key,fam,name);assert.equal(first.icon,ik,name);assert.equal(first.name,name);
 }
 // 2. Search intent ranking
 for(const [query,expected] of [['猫','geo_pet'],['熊猫','cn_chengdu'],['成都熊猫','cn_chengdu'],['双人自拍','geo_friends'],['闺蜜','geo_friends'],['自拍','geo_camera']]){
  qInput().value=query;qInput().dispatchEvent(new env.Event('input'));
  assert.equal(items()[0].key,expected,query);
 }
 qInput().value='猫';qInput().dispatchEvent(new env.Event('input'));
 assert.ok(items().some(x=>x.key==='cn_chengdu'));
 // 3. Pick 海浪 on photo 2, preserve two lines across sea <-> coast_wave switches
 all('.photoThumb76')[1].click();await flush();
 $('.canvasDock76 [data-tool76=stamp]').click();await flush();
 tab('搜索');qInput().value='海浪';qInput().dispatchEvent(new env.Event('input'));
 $(root+'[data-stamp65=geo_sea][data-icon65=coast_wave]').click();await flush();
 assert.equal(api.records[1].numberReplacement,'geo_sea');
 assert.equal(api.records[1].stamp66.icon,'coast_wave');
 assert.equal(api.records[0].numberReplacement,'none');
 const inputs=all(root+'.stampEditor83 input[type=text]');
 inputs[0].value='青岛海边';inputs[0].dispatchEvent(new env.Event('input'));
 inputs[1].value='2026 夏';inputs[1].dispatchEvent(new env.Event('input'));await flush();
 all(root+'.stampEditor83 button').find(b=>b.textContent==='更换印戳').click();await flush();
 tab('搜索');qInput().value='海滨';qInput().dispatchEvent(new env.Event('input'));
 $(root+'[data-stamp65=geo_sea]:not([data-icon65])').click();await flush();
 assert.equal(api.records[1].stamp66.icon,'');
 assert.equal(api.records[1].stamp66.title,'青岛海边');
 assert.equal(api.records[1].stamp66.subtitle,'2026 夏');
 all(root+'.stampEditor83 button').find(b=>b.textContent==='更换印戳').click();await flush();
 tab('搜索');qInput().value='海浪';qInput().dispatchEvent(new env.Event('input'));
 assert.equal(all(root+'[data-stamp65=geo_sea][data-icon65=coast_wave]')[0].getAttribute('aria-pressed'),'false');
 $(root+'[data-stamp65=geo_sea][data-icon65=coast_wave]').click();await flush();
 assert.equal(api.records[1].stamp66.icon,'coast_wave');
 assert.equal(api.records[1].stamp66.title,'青岛海边');
 assert.equal(api.records[1].stamp66.subtitle,'2026 夏');
 // 4. Legacy cross-category pair renders as 当前使用 and survives export/import
 api.records[2].numberReplacement='geo_friends';
 api.records[2].stamp66={title:'旧合影',subtitle:'2025',layout:'standard',font:'auto',fontSource:'follow',fontScale:1,fontWeight:600,icon:'geo_altitude'};
 await api.exportProject(true);await flush();const backup=downloads.pop();
 assert.ok(await api.importProject(backup.blob));await flush();
 assert.equal(api.records[2].numberReplacement,'geo_friends');
 assert.equal(api.records[2].stamp66.icon,'geo_altitude');
 all('.photoThumb76')[2].click();await flush();
 $('.canvasDock76 [data-tool76=stamp]').click();await flush();
 const legacyBtn=$(root+'[data-icon83=geo_altitude]');
 assert.ok(legacyBtn&&legacyBtn.dataset.legacy83==='true');
 assert.match(legacyBtn.getAttribute('aria-label'),/当前使用/);
 assert.equal(legacyBtn.getAttribute('aria-pressed'),'true');
 // Regular recommendations for geo_friends exclude geo_altitude / geo_distance
 assert.equal(all(root+'[data-icon83=geo_distance]').length,0);
 assert.ok(all(root+'[data-icon83=geo_camera]').length===1);
 $(root+'[data-icon83=geo_camera]').click();await flush();
 assert.equal($(root+'[data-icon83=geo_altitude]'),null);
 assert.equal($(root+'[data-icon83=geo_camera]').getAttribute('aria-pressed'),'true');
});

test('IFS-STAMP-012: single-photo stamp edit, undo/redo and batch stamp-only copy isolation',async()=>{
 const {$,all,api,flush}=studio('beta/index.html',402,770);await flush();
 await api.importPhotos([photo(0),photo(1),photo(2)]);await flush();
 const [a,b,c]=api.records,frameA=a.frameStyle,frameC=c.frameStyle;
 all('.photoThumb76')[1].click();await flush();
 $('.canvasDock76 [data-tool76=stamp]').click();await flush();
 const root='.currentPhotoSlot .stampFlow83 ';
 all(root+'.stampTabs83 button').find(x=>x.textContent==='搜索').click();
 const q=$(root+'input[type=search]');q.value='海浪';q.dispatchEvent(new (q.ownerDocument.defaultView.Event)('input'));
 $(root+'[data-stamp65=geo_sea][data-icon65=coast_wave]').click();await flush();
 assert.equal(a.numberReplacement,'none');assert.equal(b.numberReplacement,'geo_sea');assert.equal(b.stamp66.icon,'coast_wave');assert.equal(c.numberReplacement,'none');
 const action=label=>all('.canvasActions76 button').find(n=>n.textContent===label);
 assert.equal(action('撤销').disabled,false);action('撤销').click();await flush();
 assert.equal(b.numberReplacement,'none');assert.equal(a.numberReplacement,'none');assert.equal(c.numberReplacement,'none');
 assert.equal(action('重做').disabled,false);action('重做').click();await flush();
 assert.equal(b.numberReplacement,'geo_sea');assert.equal(b.stamp66.icon,'coast_wave');
 assert.equal(a.numberReplacement,'none');assert.equal(c.numberReplacement,'none');
 // Batch copy only stamp from photo 2 to photo 3
 $('.canvasDock76 [data-tool76=multi]').click();await flush();
 const stampChk=all('.multiPanel82 input').find(n=>n.value==='stamp');stampChk.checked=true;stampChk.onchange();
 all('.multiPanel82 button').find(n=>n.textContent==='手动选择照片').click();
 all('.photoThumb76')[2].click();await flush();
 $('.batchFooter107 .primary').click();await flush();
 assert.equal(a.numberReplacement,'none');
 assert.equal(c.numberReplacement,'geo_sea');
 assert.equal(c.stamp66.icon,'coast_wave');
 assert.equal(a.frameStyle,frameA);
 assert.equal(c.frameStyle,frameC);
});


test('IFS-STAMP-012: recommended camera renders, survives undo/redo and reopens without export drift',async()=>{
 const a=assert,crypto=require('node:crypto');

 const {$,all,api,flush,env,downloads}=studio('beta/index.html',402,760);await flush();
 await api.importPhotos([photo(0),photo(1)]);await flush();
 $('.canvasDock76 [data-tool76=stamp]').click();await flush();
 const root='.currentPhotoSlot .stampFlow83 ';
 const tab=n=>all(root+'.stampTabs83 button').find(b=>b.textContent===n).click();
 tab('搜索');const q=$(root+'input[type=search]');q.value='好友合影';q.dispatchEvent(new env.Event('input'));
 $(root+'[data-stamp65=geo_friends]').click();await flush();
 const base=api.TRAVEL_STAMPS64.geo_friends, camera=api.TRAVEL_STAMPS64.geo_camera, pic=api.records[0], other=api.records[1];
 const hash=async (run)=>{await run();await flush();const b=await downloads.pop().blob.arrayBuffer();return crypto.createHash('sha256').update(Buffer.from(b)).digest('hex');};
 const pathFor=r=>api.stampPlan(api.FILMS.mini,r,'classic',api.frameType73(r,'classic'),65,10).mark.path;
 a.equal(pathFor(pic),base.path);
 const sample=all(root+'[data-icon83=geo_camera]')[0];a.ok(sample);sample.click();await flush();
 a.equal(pic.stamp66.icon,'geo_camera');a.equal($(root+'[data-icon83=geo_camera]').getAttribute('aria-pressed'),'true');
 a.equal(pathFor(pic),camera.path,'recommended camera must render the camera path');
 const action=n=>all('.canvasActions76 button').find(b=>b.textContent===n);
 a.equal(action('撤销').disabled,false);action('撤销').click();await flush();a.equal(pathFor(pic),base.path);
 a.equal(action('重做').disabled,false);action('重做').click();await flush();a.equal(pathFor(pic),camera.path);
 a.equal(other.numberReplacement,'none');
 const before={png:await hash(()=>api.exportPNG()),pdf:await hash(()=>api.exportPDF())};
 await api.exportProject(true);await flush();const saved=downloads.pop();
 a.ok(await api.importProject(saved.blob));await flush();
 a.equal(api.records[0].stamp66.icon,'geo_camera');a.equal(pathFor(api.records[0]),camera.path);
 a.deepEqual({png:await hash(()=>api.exportPNG()),pdf:await hash(()=>api.exportPDF())},before);
});
