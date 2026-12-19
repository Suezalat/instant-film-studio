'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {test}=require('node:test');
const {studio,photo}=require('../tests/studio-dom.cjs');
const get=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=get('index.html'), sw=get('sw.js'), manifest=JSON.parse(get('manifest.webmanifest'));
test('Beta keeps an unlisted dedicated app and isolates every known data namespace',()=>{
 assert.equal(manifest.scope,'./');assert.equal(manifest.id,'./');assert.equal(manifest.start_url,'./');
 assert.match(html,/name="robots" content="noindex,nofollow"/);
 assert.match(html,/localStorage.getItem\("ifs-beta:"\+k\)/);
 assert.match(html,/localStorage.setItem\("ifs-beta:"\+k,v\)/);
 const dbs=[...html.matchAll(/indexedDB\.open\('([^']+)'/g)].map(x=>x[1]).sort();
 assert.deepEqual(dbs,['IFS_BETA_Fonts','IFS_BETA_LUT_Favorites','IFS_BETA_Local_Draft']);
 assert.ok(html.includes('buildAmbientWall'));assert.ok(html.includes("register('./sw.js',{scope:'./'"));
 assert.match(html,/window.open\('\.\/feedback.html','_blank','noopener,noreferrer'\)/);
});
test('Beta stages a complete update, waits for user action, and never deletes production cache',async()=>{
 const scope='https://example.test/instant-film-studio/beta/',prefix='ifs-beta-shell:'+scope+':';
 const production='ifs-shell:https://example.test/instant-film-studio/:v100.0.11';
 const handlers={},deleted=[],requests=[];let activated=0,claimed=0,job,content=html,version=manifest.version;
 const cache={addAll:async list=>requests.push(...list),match:async key=>({
  text:async()=>key.endsWith('feedback.html')?'OFFLINE FEEDBACK':content,
  json:async()=>({...manifest,version})
 })};
 const self={registration:{scope},skipWaiting:async()=>{activated++;},clients:{claim:async()=>{claimed++;},},addEventListener:(k,f)=>handlers[k]=f};
 const caches={open:async key=>{assert.equal(key,prefix+'v'+manifest.version);return cache;},
   delete:async key=>{deleted.push(key);return true;},
   keys:async()=>[production,prefix+'older',prefix+'v'+manifest.version]};
 let online=true;let info;
 vm.runInNewContext(sw,{self,caches,URL,Request,Response,fetch:async()=>{
  if(!online)throw Error('offline');return new Response('LIVE FEEDBACK');
 }});
 const event=(type,options={})=>{handlers[type]({...options,waitUntil(p){job=p;}});return job;};
 await event('install');
 assert.equal(activated,0,'no forced reload on ordinary update');
 assert.equal(requests.length,7);assert.ok(requests.every(r=>r.url.startsWith(scope)));
 await event('message',{data:{type:'BETA_RELEASE'},ports:[{postMessage:x=>info=x}]});
 assert.equal(info.version,'v'+manifest.version);
 await event('message',{data:{type:'ACTIVATE_UPDATE'}});assert.equal(activated,1);
 await event('activate');assert.equal(claimed,1);assert.deepEqual(deleted,[prefix+'older']);
 const nav=()=>new Promise(resolve=>handlers.fetch({request:{method:'GET',mode:'navigate',url:scope+'feedback.html'},respondWith:resolve}));
 assert.equal(await (await nav()).text(),'LIVE FEEDBACK');online=false;
 assert.equal(await (await nav()).text(),'OFFLINE FEEDBACK');
 content=html.replace('v'+manifest.version,'old');
 await assert.rejects(event('install'),/version mismatch/);
 content=html;version='old';
 await assert.rejects(event('install'),/version mismatch/);assert.equal(activated,1);
 assert.ok(!deleted.includes(production));
});
for(const width of [390,1280]){
 test('new Beta welcome and import at '+width+'px',async()=>{
  const {$,api,flush}=studio('beta/index.html',width,844);await flush();
  assert.ok($('#betaFeedback'));assert.ok($('.ifsAmbientBg'));
  assert.equal($('.guideStart75').hidden,false);
  await api.importPhotos([photo(0)]);await flush();
  assert.equal($('.guideStart75').hidden,true);
 });
}

test('feedback embeds only the verified anonymous form and offers the same public fallback',()=>{
 const page=get('feedback.html');
 const form='https://hcn6zap36s40.feishu.cn/share/base/form/shrcnW3LABlntGQsyX7FqIwWcUe';
 const frame=page.match(/<iframe\b[^>]*>/g);
 assert.equal(frame?.length,1);assert.ok(frame[0].includes('src="'+form+'"'));
 assert.match(frame[0],/title="[^"]+"/);
 assert.match(frame[0],/referrerpolicy="no-referrer"/);
 assert.match(frame[0],/camera 'none'; microphone 'none'; geolocation 'none'/);
 assert.ok(page.includes('href="'+form+'" target="_blank" rel="noopener noreferrer"'));
 assert.doesNotMatch(page,/<textarea|复制反馈|<script\b|\/wiki\/|\/open-apis\//);
 assert.match(page,/frame-src https:\/\/hcn6zap36s40\.feishu\.cn https:\/\/accounts\.feishu\.cn https:\/\/login\.feishu\.cn;/);
});

test('Gemini tools initialize and keep background thumbnails off until explicitly enabled', async()=>{
 const {$,api,env,flush}=studio('beta/index.html',390,844);
 await flush();
 const setting=$('.ifsAmbientSourceNote');
 assert.ok(setting);assert.equal(setting.getAttribute('aria-pressed'),'false');
 assert.equal(env.localStorage.getItem('ifs-beta:ambient-gallery-v1'),null);
 assert.ok($('#editPaperCost')&&$('#cutOrderMarks')&&$('#genCalSheetBtn')&&$('#addCoverCardBtn'));
 setting.click();assert.equal(setting.getAttribute('aria-pressed'),'true');
 env.localStorage.setItem('ifs-beta:ambient-gallery-v1','[]');
 setting.click();assert.equal(setting.getAttribute('aria-pressed'),'false');
 assert.equal(env.localStorage.getItem('ifs-beta:ambient-gallery-v1'),null);
 assert.equal(env.localStorage.getItem('ifs-beta:ambient-consent-v1'),null);
 await api.importPhotos([photo(1)]);await flush();
 assert.equal(env.localStorage.getItem('ifs-beta:ambient-gallery-v1'),null);
});

test('EXIF recommendation and parameter stamp work in built Beta',async()=>{
 const {$,api,flush}=studio('beta/index.html',390,844);
 await api.importPhotos([photo(2)]);await flush();
 api.selected.exifFull={focal:85,aperture:1.8,exposure:1/125,iso:200,date:'2026:12:19 12:10:30'};
 $('.canvasDock76 [data-tool76=filter]').click();await flush();
 $('#pRecommend54').click();await flush();
 assert.equal(api.selected.filmPreset,'warm');
 $('#pExifStamp54').click();await flush();
 assert.equal(api.selected.metaText,'85mm · f/1.8 · 1/125s · ISO 200');
});

test('paper-cost estimate and cut-order setting stay inside the Beta project',async()=>{
 const {$,api,env,flush}=studio('beta/index.html',1280,900);
 await api.importPhotos([photo(1),photo(2)]);await flush();
 $('#paperType').value='4r';$('#paperType').dispatchEvent(new env.Event('change',{bubbles:true}));
 env.prompt=()=> '2.35';
 $('#editPaperCost').click();await flush();
 assert.equal(JSON.parse(env.localStorage.getItem('ifs-beta:paper-cost-v1'))['4r'],2.35);
 assert.equal(env.localStorage.getItem('ifs-paper-cost-v1'),null);
 assert.match($('#paperUse').textContent,/废纸 .*约 ¥/);
 $('#cutOrderMarks').checked=true;
 $('#cutOrderMarks').dispatchEvent(new env.Event('change',{bubbles:true}));await flush();
 assert.equal($('#cutOrderMarks').checked,true);
});

test('calibration PNG carries 300 PPI physical dimensions',async()=>{
 const {$,api,downloads,flush}=studio('beta/index.html',390,844);
 await api.importPhotos([photo(0)]);await flush();
 await $('#genCalSheetBtn').onclick();await flush();
 const d=downloads.pop();assert.match(d?.name??'',/^instant-press-calibration-.*\.png$/);
 const bytes=Buffer.from(await d.blob.arrayBuffer()),i=bytes.indexOf('pHYs');
 assert.ok(i>0);assert.equal(bytes.readUInt32BE(i+4),11811);
 assert.equal(bytes.readUInt32BE(i+8),11811);assert.equal(bytes[i+12],1);
});

test('cover card is inserted as a real photo without replacing the batch',async()=>{
 const {$,api,env,flush}=studio('beta/index.html',390,844);
 await api.importPhotos([photo(0)]);await flush();
 const original=api.records.find(r=>r.file).file;
 const names=['周末合辑','三明'];
 env.prompt=()=> names.shift();
 await $('#addCoverCardBtn').onclick();await flush();
 const batch=api.records.filter(r=>r.file);
 assert.equal(batch.length,2);
 assert.equal(batch[0].file,original);
 assert.equal(batch[1].captionText,'周末合辑');
 assert.match(batch[1].file.name,/^cover-/);
});

test('invalid calibration JSON does not reset an existing calibration',async()=>{
 const {$,env,flush}=studio('beta/index.html',390,844);
 await flush();
 const control=$('#calFileInput');
 const put=async value=>control.onchange({target:{files:[new File([JSON.stringify(value)],'cal.json')],value:'cal.json'}});
 await put({schema:1,type:'instant-press-calibration',calibration:{scale:1.02,dx:2,dy:0,angle:0}});
 assert.match($('#message').textContent,/已导入校准配置/);
 const saved=env.localStorage.getItem('ifs-beta:instant_film_v19_print_calibration');
 assert.equal(JSON.parse(saved).scale,1.02);
 await put({invalid:true});
 assert.match($('#message').textContent,/格式无效/);
 assert.equal(env.localStorage.getItem('ifs-beta:instant_film_v19_print_calibration'),saved);
});

test('new Beta projects default to enabled four-corner guides and explicit choices round-trip',async()=>{
 const {$,api,env,flush,downloads}=studio('beta/index.html',390,844);
 await api.importPhotos([photo(0)]);await flush();
 assert.equal($('#cropMarks').checked,true);assert.equal($('#cropStyle').value,'corners');
 $('#cropMarks').checked=false;$('#cropStyle').value='full';
 const input=$('#cropStyle');input.dispatchEvent(new env.Event('change',{bubbles:true}));
 await api.exportProject(true);await flush();
 const project=downloads.pop();assert.ok(project?.blob);
 input.value='corners';$('#cropMarks').checked=true;
 assert.equal(await api.importProject(project.blob),true,$('#projectStatus').textContent);await flush();
 assert.equal(input.value,'full');assert.equal($('#cropMarks').checked,false);
 assert.match(html,/checked=typeof settings.cropMarks==='boolean'\?settings.cropMarks:true/);
 assert.match(html,/value=settings.cropStyle==='full'\?'full':'corners'/);
});
