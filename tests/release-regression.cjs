// Run with node --test tests/release-regression.cjs. No network or build in the working tree.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const channel=require('../scripts/production-channel.cjs');
const held=channel.mode(root)==='beta';
function formalAsset(file){
  if(!held)return fs.readFileSync(path.join(root,file));
  if(file==='index.html')return Buffer.from(channel.removeHold(fs.readFileSync(path.join(root,file),'utf8')));
  if(file==='sw.js'){
    const r=spawnSync(process.execPath,['scripts/build-release.cjs','--print-formal-worker'],{cwd:root});
    assert.equal(r.status,0,r.stderr?.toString());return r.stdout;
  }
  return fs.readFileSync(path.join(root,file));
}

test('EdgeOne builds the exact patch release and rejects mixed files',t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ifs-release-'));
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
  fs.mkdirSync(path.join(tmp,'scripts'));
  const script='scripts/build-edgeone.cjs';
  const assets=['index.html','sw.js','manifest.webmanifest','release-sources.json','FONT-LICENSES.md',
    'icon-180.png','icon-192.png','icon-512.png','icon-maskable.png'];
  for(const file of [script,...assets])fs.copyFileSync(path.join(root,file),path.join(tmp,file));
  if(held){
    const deny=spawnSync(process.execPath,[script],{cwd:tmp,encoding:'utf8'});
    assert.notEqual(deny.status,0);assert.match(deny.stderr,/Version mismatch/);
    for(const file of ['index.html','sw.js'])fs.writeFileSync(path.join(tmp,file),formalAsset(file));
  }
  const build=()=>spawnSync(process.execPath,[script],{cwd:tmp,encoding:'utf8'});
  const good=build();assert.equal(good.status,0,good.stderr);
  const release=JSON.parse(fs.readFileSync(path.join(tmp,'dist','release.json')));
  assert.match(release.version,/^\d+\.\d+\.\d+$/);
  for(const file of assets){
    const buf=fs.readFileSync(path.join(tmp,'dist',file));
    assert.equal(buf.length,release.files[file].bytes);
    assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),release.files[file].sha256);
    assert.ok(buf.equals(formalAsset(file)));
  }
  const worker=path.join(tmp,'sw.js'),src=fs.readFileSync(worker,'utf8');
  assert.ok(src.includes("'v"+release.version+"'"));
  const next=release.version.replace(/\d+$/,n=>String(+n+1));
  fs.writeFileSync(worker,src.replace(release.version,next));
  const mixed=build();
  assert.notEqual(mixed.status,0);assert.match(mixed.stderr,/Version mismatch/);
});

for(const prefix of ['','offline-test/']){
  test(prefix+'sw.js validates the cached HTML and preserves other scopes',async()=>{
    const sw=formalAsset(prefix+'sw.js').toString('utf8');
    const html=formalAsset(prefix+'index.html').toString('utf8');
    const scope='https://example.test/instant-film-studio/'+prefix;
    let response=html,current='',job;
    const handlers={},deleted=[],requests=[];
    const cache={
      addAll:async list=>requests.push(...list),
      match:async url=>{assert.equal(url,scope+'index.html');return {text:async()=>response};}
    };
    const caches={
      open:async key=>{current=key;return cache;},
      delete:async key=>{deleted.push(key);return true;},
      keys:async()=>[current,current.replace(/[^:]+$/,'old'),'ifs-shell:https://example.test/other/:v1','other']
    };
    const self={registration:{scope},clients:{claim:async()=>{}},addEventListener:(k,f)=>handlers[k]=f};
    vm.runInNewContext(sw,{self,caches,URL,Request});
    const dispatch=type=>{handlers[type]({waitUntil(p){job=p;}});return job;};
    await dispatch('install');
    assert.equal(requests.length,6);
    assert.ok(requests.every(r=>r.cache==='reload'&&fs.existsSync(path.join(root,new URL(r.url).pathname.slice('/instant-film-studio/'.length)))));
    assert.equal(deleted.length,0);
    await dispatch('activate');
    assert.deepEqual(deleted,[current.replace(/[^:]+$/,'old')]);
    const release=html.match(/<meta name="ifs-release" content="([^"]+)"/)[1];
    assert.ok(current.endsWith(':'+release));
    if(prefix){
      const revision=release.split('.').pop();
      assert.ok(html.includes('修订 '+revision+' · 离线测试'));
    }
    response=html.replace('content="'+release+'"','content="old"');
    await assert.rejects(dispatch('install'),/version mismatch/);
    assert.equal(deleted.at(-1),current);
  });
}

test('production matches the approved print build and preserves the existing production data scope',()=>{
  const result=spawnSync(process.execPath,['scripts/build-release.cjs','--check'],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const preview=fs.readFileSync(path.join(root,'offline-test','index.html'),'utf8');
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest')));
  assert.ok(html.includes('content="v'+manifest.version+'"'));
  assert.ok(html.includes('./icon-180.png'));
  assert.doesNotMatch(html,/ifs-offline-test:|IFS_OFFLINE_TEST_|\.\.\/icon-/);
  assert.ok(html.includes('localStorage.getItem(k)')&&html.includes('localStorage.setItem(k,v)'));
  for(const db of ['Local_Draft','LUT_Favorites','Fonts']){
    assert.ok(html.includes("indexedDB.open('IFS_"+db+"'"));
    assert.ok(preview.includes("indexedDB.open('IFS_OFFLINE_TEST_"+db+"'"));
  }
  for(const entry of [html,preview]){
    assert.ok(entry.includes('function planPrintSheets('));
    assert.ok(entry.includes('function sizeKeyOf('));
    assert.ok(entry.includes('function projectVersion('));
  }
});

test('both application shells display the approved brand and keep their existing PWA identities',()=>{
  const brand='拾光印社 · Instant Film Studio';
  for(const prefix of ['','offline-test/']){
    const html=fs.readFileSync(path.join(root,prefix,'index.html'),'utf8');
    const manifest=JSON.parse(fs.readFileSync(path.join(root,prefix,'manifest.webmanifest'),'utf8'));
    assert.ok(manifest.name.startsWith(brand));
    assert.equal(manifest.id,'./');
    assert.equal(manifest.start_url,'./');
    assert.equal(manifest.scope,'./');
    assert.ok(html.includes('<title>'+brand+' |'));
    assert.ok(html.includes("brand.textContent='"+brand+"'"));
    assert.ok(html.includes("'startEyebrow','"+brand+"'"));
    assert.ok(html.includes(brand+' · 打印预览'));
    assert.doesNotMatch(html,/Instant Press|INSTANT PRESS|Instant Flim Studio/);
  }
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
  assert.equal(pkg.version,manifest.version);
});
