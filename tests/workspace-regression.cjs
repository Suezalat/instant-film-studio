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

function pdfImages(bytes){
  const header=/\/Subtype \/Image [^\n]+?\/Length (\d+) >>\nstream\n/g;
  return Array.from(bytes.toString('latin1').matchAll(header),m=>{
    const start=m.index+m[0].length;
    return bytes.subarray(start,start+Number(m[1]));
  });
}

test('proof jumps directly to sheet 2 and uses exactly that image from the full PDF',async()=>{
  const {api,$,click,downloads,flush}=await start(5);
  $('#outputPpi').value='300';
  await click('.canvasSave76');
  assert.equal($('#sheetJump').options.length,3);
  $('#sheetJump').value='1';$('#sheetJump').onchange();await flush();
  assert.equal(api.selected.file.name,'2.png');
  const initial=$('#paper').toDataURL();
  await click('#proofView');
  assert.ok($('#paper').toDataURL()!==initial);
  assert.equal($('#cropMarks').checked,true);
  await $('#proofPdfBtn').onclick();await flush();
  assert.equal(downloads.length,1);
  assert.match(downloads[0].name,/proof_page_002_300ppi/);
  assert.match($('#printJobList strong').textContent,/PDF试印 · 第 2 页/);
  assert.match($('#printJobList small').textContent,/1 页 \/ 2 张/);
  await click('#proofView');
  await $('#pdfBtn').onclick();await flush();
  assert.equal(downloads.length,2);
  const [proof,full]=await Promise.all(downloads.map(async d=>pdfImages(Buffer.from(await d.blob.arrayBuffer()))));
  assert.equal(proof.length,1);
  assert.equal(full.length,3);
  assert.ok(proof[0].equals(full[1]));
  assert.ok(!proof[0].equals(full[0]));
  await click('#editOnSheet');
  assert.equal($('#workflowScroll').dataset.tool76,'crop');
  assert.equal(api.selected.file.name,'2.png');
  await click(dock('filter'));
  $('#frontImport').click();await flush();
  assert.equal($('#workflowScroll').dataset.step47,'color');
});

test('phone preflight requires an explicit PPI or encoding change and caps preview pixels',async()=>{
  const {api,$,click,env,flush}=await start();
  env.navigator.userAgent='iPhone';
  const selected=api.selected;
  const paper=async value=>{
    $('#paperType').value=value;
    $('#paperType').dispatchEvent(new env.Event('change'));
    await flush();
  };
  $('#outputPpi').value='600';
  await click('.canvasSave76');
  await paper('a4');
  for(const id of ['pdfBtn','zipBtn','pngBtn','printBtn'])assert.ok($('#'+id).disabled,id);
  assert.equal($('#outputPpi').value,'600');
  assert.match($('#compatiblePpi98').textContent,/300 PPI/);
  env.CompressionStream=undefined;
  await click('#compatiblePpi98');
  assert.equal($('#outputPpi').value,'300');
  assert.ok(!$('#pngBtn').disabled&&$('#pdfBtn').disabled);
  await click('#compatiblePdf');
  assert.equal($('#pdfEncoding').value,'jpeg');
  assert.ok(!$('#pdfBtn').disabled);
  $('#maxSlots').value='8';
  $('#cardOrientMode').value='portrait';
  $('#customW').value=$('#customH').value='420';
  await paper('custom');
  assert.ok($('#paper').width*$('#paper').height<12100000);
  assert.ok($('#compatiblePpi98').hidden&&$('#pngBtn').disabled);
  $('#customW').value='1';await paper('custom');
  assert.equal($('#sheetState').textContent,'待调整');
  assert.equal(api.selected,selected);
  await paper('4r');
  assert.equal(api.selected,selected);
  assert.ok(!$('#pdfBtn').disabled);
});

test('cancel and confirm removing only sheet 2, then undo without rolling back other edits',async()=>{
  const {api,$,env,click,flush,all,urls}=await start(6);
  const names=()=>Array.from(photos(api),r=>r.file.name).join(',');
  await click(all('.photoThumb76')[3]);await click(dock('frame'));await click(frame);
  const source=api.selected,url=source.url;
  assert.equal(source.file.name,'3.png');
  let prompt;
  env.confirm=msg=>{prompt=msg;return false;};
  await click('#clearAll');
  assert.match(prompt,/第 2 页的 2 张/);
  assert.equal(names(),'0.png,1.png,2.png,3.png,4.png,5.png');
  assert.ok(urls.has(url));
  env.confirm=()=>true;
  await click('#clearAll');
  assert.equal(names(),'0.png,1.png,4.png,5.png');
  assert.ok(!urls.has(url));
  assert.ok(!$('#removalNotice').hidden);
  assert.equal(api.selected.file.name,'4.png');
  await click(ivory);
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(names(),'0.png,1.png,2.png,3.png,4.png,5.png');
  assert.equal(api.selected,source);
  assert.equal(source.frameStyle,'darkroom');
  assert.ok(source.url!==url&&urls.has(source.url));
  assert.equal(photos(api)[4].borderColor,'ivory');
  assert.ok($('#removalNotice').hidden);
});

test('undo after removing the last photo, cancel new batch and expire undo after import',async()=>{
  const {api,$,env,click,flush}=await start(1);
  const source=api.selected;
  env.confirm=()=>false;
  await click('#newBatch');
  assert.equal(api.selected,source);
  env.confirm=()=>true;
  await click('.thumbRemove110');
  assert.ok(!$('#removalNotice').hidden);
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(api.selected,source);
  assert.equal(photos(api).length,1);
  await click('.thumbRemove110');
  await api.importPhotos([photo(3)]);await flush();
  assert.ok($('#removalNotice').hidden);
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(photos(api).length,1);
  assert.equal(api.selected.file.name,'3.png');
});

test('start screen samples use the actual layout and keep the chosen sheet through import',async()=>{
  const {api,$,all,flush}=studio('offline-test/index.html',375,667);
  await flush();
  for(const paper of ['4r','a4','5r']){
    const b=$('.startPapers [data-paper='+paper+']');
    b.click();await flush();
    assert.equal($('#paperType').value,paper);
    assert.equal(b.getAttribute('aria-pressed'),'true');
    assert.equal(all('.startPapers [aria-pressed=true]').length,1);
    const cards=all('.startSample i'),L=api.layout;
    assert.equal(cards.length,L.count);
    assert.ok($('.startInfo').textContent.includes('每页最多 '+L.count+' 张'));
    cards.forEach((el,i)=>{
      const c=L.cards[i];
      for(const [field,f] of [['left',c.x/L.PW],['top',c.y/L.PH],['width',c.w/L.PW],['height',c.h/L.PH]]){
        assert.ok(Math.abs(parseFloat(el.style[field])-100*f)<1e-6);
      }
    });
  }
  const before=api.layout.count;
  await api.importPhotos([photo(3),photo(4)]);await flush();
  assert.equal($('#paperType').value,'5r');
  assert.equal(api.layout.count,before);
  assert.equal(photos(api).length,2);
});

test('photo management targets the exact photo and returns to the paper picker after clearing',async()=>{
  const {api,$,click,flush,all}=await start(2);
  const manage=async()=>{
    await click(dock('more'));
    await click('.guideTask75');
    assert.equal($('#workflowScroll').dataset.step47,'organize');
  };
  await manage();
  await click(all('.orderCard')[1].querySelector('.miniBtns').lastElementChild);
  assert.equal(api.selected.file.name,'1.png');
  assert.equal($('#workflowScroll').dataset.tool76,'frame');
  await manage();
  await click('#clearAll');
  assert.equal(photos(api).length,0);
  assert.ok(!$('.guideStart75').hidden);
  assert.ok(!$('#removalNotice').hidden);
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(api.selected.file.name,'1.png');
  assert.equal(photos(api).length,2);
});

test('failed recovery frees temporary URLs and can be retried without losing edits',async()=>{
  const {api,$,env,click,flush,urls}=await start(3);
  const Image=env.Image;
  await click('#clearAll');
  const before=urls.size;
  let attempt=0;
  env.Image=class extends Image{
    set src(value){
      if(++attempt===2)this.onerror();
      else super.src=value;
    }
  };
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(attempt,2);
  assert.equal(urls.size,before);
  assert.equal(photos(api).length,1);
  assert.equal(api.selected.file.name,'2.png');
  assert.ok(!$('#restoreRemoved').disabled);
  env.Image=Image;
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(photos(api).length,3);
  assert.ok($('#removalNotice').hidden);
});

test('a fixed orientation conflict offers the affected sheet and blocks exporting until repaired',async()=>{
  const {api,$,click,env,flush}=await start(4);
  await click('.canvasSave76');
  photos(api)[3].cardOrient='landscape';
  const mode=$('#cardOrientMode');
  mode.value='portrait';mode.dispatchEvent(new env.Event('change'));await flush();
  assert.ok($('#pdfBtn').disabled&&$('#proofPdfBtn').disabled);
  assert.match($('#visitPrintIssue').textContent,/第 2 页/);
  await click('#visitPrintIssue');
  assert.equal($('#sheetJump').value,'1');
  assert.equal($('#visitPrintIssue').hidden,true);
  photos(api)[3].cardOrient='auto';
  mode.dispatchEvent(new env.Event('change'));await flush();
  assert.ok(!$('#pdfBtn').disabled&&!$('#proofPdfBtn').disabled);
});

test('a rotated, downsampled custom sheet maps taps back to the correct photo and ignores the margins',async()=>{
  const {api,$,click,env,flush}=await start(2);
  $('#maxSlots').value='8';$('#cardOrientMode').value='portrait';
  $('#customW').value='420';$('#customH').value='360';
  $('#paperType').value='custom';
  $('#paperType').dispatchEvent(new env.Event('change'));
  await click('.canvasSave76');await click('#viewRight');
  const sheet=$('#paper'),L=api.layout,c=api.cards[1];
  const width=sheet.width*.2,height=sheet.height*.2;
  assert.ok(sheet.width<L.PW*300/25.4);
  sheet.getBoundingClientRect=()=>({left:0,top:0,width:height,height:width});
  async function tap(x,y){
    sheet.style.width=width+'px';
    const event=new env.Event('click');
    event.clientX=height*(1-y/L.PH);event.clientY=width*x/L.PW;
    sheet.dispatchEvent(event);await flush();
  }
  await tap(c.x+c.w/2,c.y+c.h/2);
  assert.equal(api.selected.file.name,'1.png');
  assert.equal($('#editOnSheet').textContent,'编辑第 2 张');
  await tap(1,1);
  assert.equal(api.selected.file.name,'1.png');
});

test('duplicate removal is reversible and reordering expires recovery',async()=>{
  const {api,$,click,flush,all}=await start(3);
  await api.importPhotos([photo(0)]);await flush();
  const original=Array.from(photos(api));
  assert.equal(original.length,4);
  await click('#removeExactDuplicates');
  assert.equal(photos(api).length,3);
  await $('#restoreRemoved').onclick();await flush();
  assert.ok(original.every((r,i)=>photos(api)[i]===r&&r.img));
  await click('#removeExactDuplicates');
  assert.ok(!$('#removalNotice').hidden);
  await click(all('.orderCard')[1].querySelector('.miniBtns button'));
  assert.equal(photos(api)[0],original[1]);
  assert.ok($('#removalNotice').hidden);
  await $('#restoreRemoved').onclick();await flush();
  assert.equal(photos(api)[0],original[1]);
  assert.equal(photos(api).length,3);
});
