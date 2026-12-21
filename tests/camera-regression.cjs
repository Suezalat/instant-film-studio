'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const beta=path.join(__dirname,'..','beta');
const js=fs.readFileSync(path.join(beta,'camera.js'),'utf8');
const html=fs.readFileSync(path.join(beta,'index.html'),'utf8');
const photo=JSON.parse(html.match(/const PHOTOS=(\[.*?\]);/)[1])[4];
async function exercise({motion=true,missing=false,width=390,height=844}={}){
 const events={},classes=new Set(),attrs={},loaded=[];
 let now=0,callback,stage;
 const home={clientWidth:width,clientHeight:height,prepend(el){stage=el},style:{setProperty(){}},
  addEventListener(){},classList:{add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k))}};
 const scroll={classList:{contains:k=>k==='empty75'}};
 const env={records:[],performance:{now:()=>now},window:{CanvasRenderingContext2D:true,addEventListener(){},devicePixelRatio:1},
  matchMedia:()=>({matches:!motion}),document:{fonts:{load:async()=>[]},getElementById:()=>scroll,addEventListener(){},
  createElement:()=>Object.assign(createCanvas(1,1),{style:{},setAttribute:(k,v)=>attrs[k]=v,addEventListener:(k,v)=>events[k]=v,remove(){}})},
  requestAnimationFrame:fn=>{callback=fn;return 1},cancelAnimationFrame:()=>{callback=null},setTimeout:(fn,t)=>setTimeout(fn,t).unref(),
  MutationObserver:class{observe(){}},async decode(src){
   if(src.startsWith('data:'))return loadImage(src);
   loaded.push(src);if(missing)throw Error('offline');
   return loadImage(path.join(beta,src))
  }};
 vm.createContext(env);
 vm.runInContext(js.replace(/const loadImg=src=>[^\n]+/,'const loadImg=decode;'),env);
 let settled=false;
 const ready=env.initPaperWelcome(home,photo).then(()=>{settled=true});
 for(let i=0;i<400&&!callback&&!settled;i++)await new Promise(r=>setTimeout(r,5));
 assert.ok(stage&&classes.has('paperActive'),'foreground did not start');
 if(motion&&!missing){
  assert.ok(!settled&&classes.has('paperRolling'));
  assert.equal(new Set(loaded).size,10);assert.ok(loaded.every(src=>src.startsWith('./camera-v3/')));
  for(const ms of [150,355,580,755,1040,1180,1380,1550,1760,1920,2190,3100,4800,5350,5870]){
   now=ms;callback(now);
   assert.ok(classes.has('paperRolling'),'camera stopped at '+ms);
   assert.ok(stage.getContext('2d').getImageData(stage.width/2,stage.height/2,1,1).data[3]>0);
   if(process.env.CAMERA_PREVIEW)fs.writeFileSync(process.env.CAMERA_PREVIEW+'/'+ms+'.png',stage.toBuffer('image/png'));
  }
  events.click({});
 }else if(!motion)assert.equal(loaded.length,0);
 await ready;assert.ok(!classes.has('paperRolling')&&classes.has('paperActive'));
 assert.equal(attrs['aria-label'],'重播相机动画');
 assert.ok(stage.getContext('2d').getImageData(stage.width/2,stage.height/2,1,1).data[3]>0);
}
test('V3 turns, fires, develops, skips and retains the native home',()=>exercise());
test('V3 reduced motion uses the static print without camera requests',()=>exercise({motion:false,width:320,height:568}));
test('V3 missing decorative atlas cannot block the welcome',()=>exercise({missing:true,width:844,height:390}));
