// Run with: node --test tests/audit-fixes-regression.cjs
// Zero-dependency regression suite covering the V100-RC10-L audit fixes.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.join(__dirname,'..');
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');

test('projects.js: printJobs merge keeps newest 400 jobs sorted descending by createdAt',()=>{
  const src=read('src/print/projects.js');
  const start=src.indexOf('if(Array.isArray(manifest.printJobs)){');
  const end=src.indexOf('persistPrintJobs();',start);
  assert.ok(start!==-1&&end>start,'printJobs merge block should exist in projects.js');
  const block=src.slice(start,end)+'}';

  const older=Array.from({length:300},(_,i)=>({id:`old-${i}`,createdAt:1000+i}));
  const newer=Array.from({length:250},(_,i)=>({id:`new-${i}`,createdAt:5000+i}));
  const sandbox={printJobs:older,manifest:{printJobs:newer}};
  vm.runInNewContext(block,sandbox);

  assert.equal(sandbox.printJobs.length,400);
  assert.equal(sandbox.printJobs[0].id,'new-249');
  assert.equal(sandbox.printJobs[0].createdAt,5249);
  assert.equal(sandbox.printJobs[399].id,'old-150');
  assert.equal(sandbox.printJobs[399].createdAt,1150);
});

test('effects.js: cropLutCanvas enforces 16384 limit and normalizes negative/large angles',()=>{
  const src=read('src/print/effects.js');
  const line=src.split('\n').find(l=>l.startsWith('function cropLutCanvas('));
  assert.ok(line,'cropLutCanvas function should exist');

  const makeCanvas=()=>({
    width:0,
    height:0,
    getContext(){
      return {
        scale(){},translate(){},rotate(){},drawImage(){},resetTransform(){},
        imageSmoothingEnabled:true,imageSmoothingQuality:'high'
      };
    }
  });
  let rotatedDeg=null;
  const sandbox={
    Math,Number,Error,
    calibration:{scale:1},
    pixelLimit:()=>1e9,
    PX:mm=>mm,
    applyLutPixels:c=>c,
    document:{createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas();}}
  };
  vm.runInNewContext(line,sandbox);
  // Intercept rotate call to verify normalized angle
  const origCreate=sandbox.document.createElement;
  sandbox.document.createElement=tag=>{
    const c=origCreate(tag);
    const origGet=c.getContext.bind(c);
    c.getContext=opts=>{
      const ctx=origGet(opts);
      ctx.rotate=rad=>{rotatedDeg=Math.round(rad*180/Math.PI);};
      return ctx;
    };
    return c;
  };

  // Oversized dimension (> 16384) should throw
  assert.throws(()=>sandbox.cropLutCanvas({
    img:{naturalWidth:800,naturalHeight:400},
    rotate:0,flipH:false,flipV:false,zoom:1,dx:0,dy:0
  },20000,1000,{}),/16384|超出本机限制/);

  // Negative angle (-90) should normalize to 270
  sandbox.cropLutCanvas({
    img:{naturalWidth:800,naturalHeight:400},
    rotate:-90,flipH:false,flipV:false,zoom:1,dx:0,dy:0
  },300,200,{});
  assert.equal(rotatedDeg,270);

  // Large positive angle (450) should normalize to 90
  sandbox.cropLutCanvas({
    img:{naturalWidth:800,naturalHeight:400},
    rotate:450,flipH:false,flipV:false,zoom:1,dx:0,dy:0
  },300,200,{});
  assert.equal(rotatedDeg,90);
});

test('photo-slots.js: shared editor controls resolve target via recordForControl109',()=>{
  const src=read('src/print/photo-slots.js');
  const migratedAttrs=[
    'data-number','data-cardmode','data-rotate','data-fliph','data-flipv',
    'data-filmstrength','data-filmgrain','data-shownumber',
    'data-numberreplacement','data-lutstrength','data-zoom','data-dx','data-dy'
  ];
  for(const attr of migratedAttrs){
    const idx=src.indexOf(`box.querySelectorAll('[${attr}]')`);
    assert.ok(idx!==-1,`handler for ${attr} should exist`);
    const slice=src.slice(idx,idx+420);
    assert.ok(slice.includes('recordForControl109('),`${attr} should use recordForControl109`);
    assert.ok(!slice.includes('records[slotIndex]'),`${attr} should not hardcode records[slotIndex]`);
  }
});

test('workspace.js: initWorkflow46 wraps renderSharedEditor only once',()=>{
  const src=read('src/print/workspace.js');
  const start=src.indexOf('function initWorkflow46(');
  assert.ok(start!==-1,'initWorkflow46 should exist');
  const body=src.slice(start);
  const matches=body.match(/renderSharedEditor\s*=\s*function/g)||[];
  assert.equal(matches.length,1,'renderSharedEditor should be wrapped once in initWorkflow46');
});

test('actions.js & color-editor.js: batch/ledger/output handlers guard against busy state',()=>{
  const actions=read('src/print/actions.js');
  const guardedArchiveIds=[
    '#applyFrameStyleBatch','#resetFrameStyleBatch',
    '#applyAppearanceBatch','#resetAppearanceBatch',
    '#applyFilmBatch','#resetFilmBatch',
    '#lutUpload','#applyLutBatch','#clearLutBatch',
    '#applyNumberBadgeBatch','#showArchiveNumbers','#hideArchiveNumbers',
    '#applyCaptionBatch','#restoreLedger','#clearLedger'
  ];
  for(const id of guardedArchiveIds){
    const pos=actions.indexOf(`$('${id}')`);
    assert.ok(pos!==-1,`${id} handler should exist`);
    const snippet=actions.slice(pos,pos+220);
    assert.ok(snippet.includes('archiveBusy()'),`${id} should check archiveBusy()`);
  }
  const resetCalPos=actions.indexOf("$('#resetCalibration')");
  assert.ok(resetCalPos!==-1);
  assert.ok(actions.slice(resetCalPos,resetCalPos+120).includes('exportInProgress'),'#resetCalibration should check exportInProgress');

  const safeGuidePos=actions.indexOf("$('#showSafeGuides')");
  assert.ok(safeGuidePos!==-1);
  assert.ok(actions.slice(safeGuidePos,safeGuidePos+100).includes('archiveBusy()'),'#showSafeGuides should check archiveBusy()');

  const saveQualityPos=actions.indexOf('function saveOutputQuality()');
  assert.ok(saveQualityPos!==-1);
  assert.ok(actions.slice(saveQualityPos,saveQualityPos+120).includes('archiveBusy()'),'saveOutputQuality should check archiveBusy()');

  const captionPos=actions.indexOf("$('#applyCaptionBatch')");
  assert.ok(actions.slice(captionPos,captionPos+260).includes('r.file&&r.img'),'#applyCaptionBatch should filter decoded records (r.file&&r.img)');

  const color=read('src/print/color-editor.js');
  const delPos=color.indexOf("p('PresetDelete').onclick");
  assert.ok(delPos!==-1);
  assert.ok(color.slice(delPos,delPos+120).includes('archiveBusy()'),'PresetDelete should check archiveBusy()');
});

test('export.js: openPrintPage revokes Blob URLs on pagehide and on error',()=>{
  const src=read('src/print/export.js');
  const start=src.indexOf('async function openPrintPage()');
  const end=src.indexOf('function openCalibrationPage()');
  assert.ok(start!==-1&&end>start,'openPrintPage should exist');
  const body=src.slice(start,end);
  assert.ok(body.includes("addEventListener('pagehide'"),'print window should revoke URLs on pagehide');
  assert.ok(body.includes('URL.revokeObjectURL(i.src)'),'pagehide should call URL.revokeObjectURL');
  assert.ok(body.includes('win.URL.revokeObjectURL(u)'),'catch block should revoke partial pgs URLs');
});

test('layout.js: smartRows and gridLayout align edges for straight guillotine cuts',()=>{
  const stateSrc=read('src/print/state.js');
  const layoutSrc=read('src/print/layout.js');
  const q=id=>({
    value:id==='#safeMargin'?'6.5':id==='#cutGapTarget'?'6':'1',
    getContext:()=>({})
  });
  const sandbox={
    Math,Number,String,Array,Object,Map,Set,JSON,Infinity,isFinite,
    document:{querySelector:q,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem:()=>{}},
    navigator:{hardwareConcurrency:4},
    sourcePhotoDirection:()=>'portrait',
    filmOf:()=>({w:54,h:86,native:'portrait'}),
    records:[],
    cleanGrade:()=>({}),
    cleanStamp66:()=>({}),
    archiveReplacementDefault:'none',
    MAX_RENDER_SLOTS:40
  };
  vm.runInNewContext(stateSrc+'\n'+layoutSrc,sandbox);

  // 1. smartRows on Letter (279.4 x 215.9): all rows share left x, and mixed row groups orientations & aligns top y
  const sr=sandbox.smartRows(279.4,215.9,4,40,{loaded:10,portrait:0,landscape:0},3.2);
  assert.equal(sr.count,10);
  const rowYs=[...new Set(sr.cards.map(c=>c.y.toFixed(2)))];
  assert.equal(rowYs.length,3,'3 rows should have only 3 distinct top y values');
  const rowLefts=rowYs.map(y=>Math.min(...sr.cards.filter(c=>c.y.toFixed(2)===y).map(c=>c.x)));
  assert.ok(rowLefts.every(x=>Math.abs(x-rowLefts[0])<1e-6),'all rows should share the same left x');

  // 2. gridLayout with partial last row (3 cards in 2x2): last row aligns with column 1 left x
  const gl=sandbox.gridLayout(150,200,4,3,'portrait',3.2);
  assert.equal(gl.count,3);
  assert.equal(gl.cards[2].x,gl.cards[0].x,'partial last row should align to column 1');
});
