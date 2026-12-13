// Full inline script and rendered DOM, with software canvas and synthetic files.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {studio,photo}=require('./studio-dom.cjs');

const dock=k=>'.canvasDock76 [data-tool76='+k+']';
const frame='.frameChoice110[data-frame110=darkroom]';
const ivory='.colorChoice110[data-color110=ivory]';
const photos=api=>api.records.filter(r=>r.img);
const styles=api=>Array.from(photos(api),r=>[r.frameStyle,r.borderColor]);
async function start(n=3,width=390,height=844){
  const fixture=studio('offline-test/index.html',width,height);
  const {$,api,flush}=fixture;
  await flush();
  assert.equal($('.guideStart75').hidden,false);
  await api.importPhotos(Array.from({length:n},(_,i)=>photo(i,i===1)));
  await flush();
  assert.equal(photos(api).length,n);
  assert.equal($('.guideStart75').hidden,true);
  fixture.click=async selector=>{
    const el=typeof selector==='string'?$(selector):selector;
    assert.ok(el,String(selector));
    assert.ok(!el.disabled&&!el.hidden,'unavailable: '+el.outerHTML.slice(0,100));
    el.click();await flush();
  };
  return fixture;
}

test('the checked-in offline entry point matches its sources',()=>{
  execFileSync(process.execPath,['scripts/build-print.cjs','--check'],{cwd:require('node:path').join(__dirname,'..')});
});

test('stacked layout keeps preview, zoom, selection and tool context on expand and collapse',async()=>{
  const {api,env,$,click,flush,all}=await start();
  const root=$('.container'),panel=$('#workflowScroll'),head=$('#pinnedPreview');
  assert.equal(root.dataset.layout91,'stack');
  assert.equal($('#digitalStudio'),null);
  assert.equal($('#modeDigital'),null);
  assert.equal(all('.canvasDock76 .canvasTool76').filter(b=>!b.hidden).length,8);
  assert.equal(all('.thumbTrack .photoThumb76').length,3);
  assert.equal($('.thumbTrack .thumbRemove110'),null);
  const source=api.selected,layout=JSON.stringify(api.cards);
  await click('#previewExpand108');
  assert.equal(root.dataset.previewLarge108,'true');
  await click('#previewExpand108');
  await click(dock('frame'));
  panel.scrollTop=123;
  await click('#sharedZoomPlus');
  await click('#previewExpand108');
  assert.equal(root.dataset.previewLarge108,'true');
  assert.match($('#sharedViewStatus').textContent,/125%/);
  const esc=new env.Event('keydown');esc.key='Escape';
  env.document.dispatchEvent(esc);await flush();
  assert.equal(root.dataset.previewLarge108,'false');
  assert.equal(panel.scrollTop,123);
  assert.equal(panel.dataset.tool76,'frame');
  assert.equal(api.selected,source);
  assert.equal(JSON.stringify(api.cards),layout);
  await click('.canvasSave76');
  assert.equal(head.dataset.view,'paper');
  assert.ok($('.pageNavigator #previewExpand108'));
  await click('#previewExpand108');
  assert.equal(root.dataset.previewLarge108,'true');
  await click('#nextPage');
  assert.match($('#pageIndicator').textContent,/2 \/ 2/);
  await click('#previewExpand108');
  assert.equal(head.dataset.tool76,'output');
  await click('.context76 button');
  assert.equal(head.dataset.view,'frame');
  assert.equal(api.selected.file.name,'2.png');
});

test('frame copy locks the source and only changes selected targets, preserving history',async()=>{
  const {api,$,all,click}=await start();
  const [a,b,c]=photos(api);
  const original=[b.date,b.rotate,b.filmPreset,b.file,c.file];
  await click(dock('frame'));await click(frame);await click(ivory);
  assert.deepEqual(styles(api),[['darkroom','ivory'],['classic','white'],['classic','white']]);
  await click('.frameEditor110>button');
  assert.equal($('.batchFooter107 .primary').disabled,true);
  await click(all('.photoThumb76')[1]);
  assert.equal(api.selected,a);
  await click('.batchFooter107 .primary');
  assert.deepEqual(styles(api),[['darkroom','ivory'],['darkroom','ivory'],['classic','white']]);
  assert.deepEqual([b.date,b.rotate,b.filmPreset,b.file,c.file],original);
  await click(all('.photoThumb76')[1]);
  await click(all('.canvasActions76 button')[0]);
  assert.equal(b.frameStyle,'classic');
  assert.equal(a.frameStyle,'darkroom');
  await click(all('.canvasActions76 button')[1]);
  assert.equal(b.frameStyle,'darkroom');
});

test('filter thumbnails, stamp picker and common tools work without digital panels',async()=>{
  const {api,$,all,click}=await start(2,375,667);
  await click(dock('filter'));
  const look=all('#pFilmThumbs54 button').find(b=>b.dataset.look!=='original');
  assert.ok(look);
  await click(look);
  assert.equal(api.selected.filmPreset,look.dataset.look);
  assert.equal(photos(api)[1].filmPreset,'original');
  await click(dock('stamp'));
  const badge=$('.currentPhotoSlot [data-stamp65]');
  assert.ok(badge);await click(badge);
  assert.notEqual(api.selected.numberReplacement,'none');
  assert.equal(photos(api)[1].numberReplacement,'none');
  for(const k of ['text','font','crop','more']){
    await click(dock(k));
    assert.equal($('#workflowScroll').dataset.tool76,k);
  }
});

test('project round trip preserves the images, legacy edits and active frame controls',async()=>{
  const {api,$,click,flush,downloads,urls}=await start(2);
  await click(dock('frame'));await click(frame);
  const r=api.selected;
  r.digitalTitle='老项目';r.digitalFormat='square';
  r.digitalEdit54={paper:'ivory',zoom:1.3,frameAngle:4};
  r.digitalStickers=[{type:'label',text:'旅行'}];
  await api.exportProject(true);await flush();
  const saved=downloads.pop().blob;
  assert.equal(await api.importProject(saved),true,$('#projectStatus').textContent);
  await flush();
  assert.equal(api.selected.digitalTitle,'老项目');
  assert.equal(api.selected.digitalFormat,'square');
  assert.equal(api.selected.digitalEdit54.paper,'ivory');
  assert.equal(api.selected.digitalEdit54.zoom,1.3);
  assert.equal(api.selected.digitalStickers[0].text,'旅行');
  assert.equal(api.selected.frameStyle,'darkroom');
  await click(ivory);
  assert.equal(api.selected.borderColor,'ivory');
  const restored=api.selected;
  await api.importProject(saved.slice(0,42));await flush();
  assert.match($('#projectStatus').textContent,/恢复失败/);
  assert.equal(api.selected,restored);
  assert.ok(urls.has(restored.url));
  assert.equal($(frame).disabled,false);
});

test('legacy local draft restores original files, settings, selection and print-only editor',async()=>{
  const {api,$,click,all,drafts,flush}=await start(3);
  await click(all('.photoThumb76')[2]);
  await click(dock('frame'));await click(frame);
  await $('#draftSave').onclick();await flush();
  const draft=drafts.get('latest');
  assert.equal(draft.count,3);
  draft.mode=true;
  const old=JSON.parse(draft.json);
  Object.assign(old.settings,{digitalResolution:'source',digitalMime54:'image/jpeg',digitalQuality54:85});
  draft.json=JSON.stringify(old);
  await click('.thumbRemove110');
  assert.equal(photos(api).length,2);
  await $('#draftRestore').onclick();await flush();
  assert.match($('#draftStatus').textContent,/已恢复旧数字项目/);
  assert.equal(api.selected.file.name,'2.png');
  assert.equal(api.selected.frameStyle,'darkroom');
  await $('#draftSave').onclick();
  const settings=JSON.parse(drafts.get('latest').json).settings;
  assert.equal(settings.digitalResolution,'source');
  assert.equal(settings.digitalMime54,'image/jpeg');
  assert.equal(settings.digitalQuality54,85);
});

test('remove through the last photo, release URLs, import again and adapt to wide layouts',async()=>{
  const {api,urls,click,flush,env,$,all}=await start(2,320,568);
  const originals=Array.from(photos(api),r=>r.url);
  await click('.thumbRemove110');
  await click('.thumbRemove110');
  assert.equal(photos(api).length,0);
  assert.equal(all('.photoThumb76').length,0);
  assert.equal($('.guideStart75').hidden,false);
  assert.ok(originals.every(url=>!urls.has(url)));
  await api.importPhotos([photo(2)]);await flush();
  assert.equal(all('.photoThumb76').length,1);
  await click('#previewExpand108');
  for(const [width,height,mode] of [[844,390,'split'],[1100,820,'rail'],[1500,900,'desktop'],[390,844,'stack']]){
    env.innerWidth=width;env.innerHeight=height;
    env.document.defaultView.dispatchEvent(new env.Event('resize'));await flush();
    assert.equal($('.container').dataset.layout91,mode);
    assert.equal($('.container').dataset.previewLarge108,'false');
    assert.equal($('#previewExpand108').hidden,mode!=='stack');
  }
});
