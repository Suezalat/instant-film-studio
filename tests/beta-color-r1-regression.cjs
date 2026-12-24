'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const {test}=require('node:test');
const html=fs.readFileSync(path.join(__dirname,'../beta/index.html'),'utf8');
const start=html.indexOf('const FILM_LOOKS={'),end=html.indexOf('function numberBadgeText(rec)',start);
const c=vm.createContext({Uint8ClampedArray,Uint8Array,Float32Array,Map,Set,Math});
assert(start>=0&&end>start);
const api=vm.runInContext(html.slice(start,end)+';({FILM_LOOKS,printTone,filmFilter,applyPrintTone,ifsColorTable,ifsColorR1})',c);
const keys=['ifs_cn_a','ifs_cn_b','ifs_cc_a','ifs_cc_b'];
test('new look keys are opt-in; original and all 15 historical recipes remain registered',()=>{
 assert.deepEqual(Object.keys(api.FILM_LOOKS),['original','mist','dusk','silver','warm','fuji','vintage','cine','chrome','bw','pastel','moody','sunset','forest','instant','nocturne',...keys]);
 for(const k of keys){assert.equal(api.printTone({filmPreset:k,filmStrength:0}),null);assert.equal(api.printTone({filmPreset:k,filmStrength:75}),k);assert.equal(api.filmFilter({filmPreset:k,filmStrength:75}),'none');}
});
test('new shared tone path preserves zero and alpha; four styles differ and match the v2 LUT engine',()=>{
 const src=new Uint8ClampedArray(4*512);for(let i=0;i<512;i++)src.set([i%256,255-i%256,i*17%256,i%256],4*i);
 const out=new Set();
 for(const k of keys){
  const zero=src.slice();api.applyPrintTone(zero,k,0);assert.deepEqual(zero,src);
  const x=src.slice();api.applyPrintTone(x,k,.75);
  // use same VM realm for the options object, as the actual app does
  c.probeSrc=src;c.probeKey=k;
  const y=vm.runInContext("ifsColorR1.applyColorPipeline(probeSrc,512,1,{lut:ifsColorTable(probeKey),interpolation:'trilinear',strength:75})",c);
  assert.deepEqual(x,y);for(let i=3;i<x.length;i+=4)assert.equal(x[i],src[i]);out.add(Buffer.from(x).toString('base64'));
 }
 assert.equal(out.size,4);
});
