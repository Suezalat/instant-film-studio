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
test('paused Beta migration activates only after cache check; never touches production',async()=>{
 const scope='https://example.test/instant-film-studio/beta/',prefix='ifs-beta-shell:'+scope+':';
 const production='ifs-shell:https://example.test/instant-film-studio/:v100.0.11';
 const handlers={},deleted=[],requests=[];let activated=0,claimed=0,job,content=html;
 const cache={addAll:async list=>requests.push(...list),match:async key=>({text:async()=>key.endsWith('feedback.html')?'OFFLINE FEEDBACK':content})};
 const self={registration:{scope},skipWaiting:async()=>{activated++;},clients:{claim:async()=>{claimed++;}},addEventListener:(k,f)=>handlers[k]=f};
 const caches={open:async key=>{assert.equal(key,prefix+'v'+manifest.version);return cache;},
               delete:async key=>{deleted.push(key);return true;},
               keys:async()=>[production,prefix+'paused',prefix+'v'+manifest.version]};
 let online=true;
 vm.runInNewContext(sw,{self,caches,URL,Request,fetch:async()=>{
  if(!online)throw Error('offline');return new Response('LIVE FEEDBACK');
 }});
 const event=type=>{handlers[type]({waitUntil(p){job=p;}});return job;};
 await event('install');
 assert.equal(activated,1);
 assert.equal(requests.length,7);assert.ok(requests.every(r=>r.url.startsWith(scope)));
 await event('activate');assert.equal(claimed,1);assert.deepEqual(deleted,[prefix+'paused']);
 const nav=()=>new Promise(resolve=>handlers.fetch({request:{method:'GET',mode:'navigate',url:scope+'feedback.html'},respondWith:resolve}));
 assert.equal(await (await nav()).text(),'LIVE FEEDBACK');online=false;
 assert.equal(await (await nav()).text(),'OFFLINE FEEDBACK');
 content=html.replace('v'+manifest.version,'old');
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
