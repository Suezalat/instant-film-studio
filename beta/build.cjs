// Rebuild isolated Beta with a source overlay; never rewrite production output.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const productionChannel=require('../scripts/production-channel.cjs');
const pinned=productionChannel.removeHold(read('index.html'));
const sha=crypto.createHash('sha1').update('blob '+Buffer.byteLength(pinned)+'\0').update(pinned).digest('hex');
if(sha!=='f3d5f5ccce62181c5903e64ba8e077016d21330b')throw Error('Beta requires pinned V100.0.11 shell');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ifs-beta-build-'));
let source;
try{
 for(const dir of ['src','scripts','offline-test'])fs.mkdirSync(path.join(temp,dir));
 fs.cpSync(path.join(root,'src/print'),path.join(temp,'src/print'),{recursive:true});
 for(const key of ['scripts/build-print.cjs','scripts/production-channel.cjs','manifest.webmanifest'])fs.copyFileSync(path.join(root,key),path.join(temp,key));
 const release=read('scripts/build-release.cjs'),ver="const version='100.0.11';";
 if(!release.includes(ver))throw Error('Unexpected base release version');
 fs.writeFileSync(path.join(temp,'scripts/build-release.cjs'),release.replace(ver,"const version='100.0.13';"));
 const oldWorker=read('offline-test/sw.js');
 fs.writeFileSync(path.join(temp,'offline-test/sw.js'),oldWorker.replaceAll('v100-rc10-l.0.11','v100-rc10-l.0.13'));
 const patch=path.join(__dirname,'gemini-v100.0.13.patch');
 execFileSync('git',['apply','--check','--include=src/print/*',patch],{cwd:temp});
 execFileSync('git',['apply','--include=src/print/*',patch],{cwd:temp});
 for(const file of ['build-print.cjs','build-release.cjs'])execFileSync(process.execPath,[path.join(temp,'scripts',file)],{cwd:temp});
 source=fs.readFileSync(path.join(temp,'index.html'),'utf8');
}finally{fs.rmSync(temp,{recursive:true,force:true});}
const release='100.0.13-beta.5';
let s=source;
function replace(a,b){if(!s.includes(a))throw Error('Missing '+a);s=s.replaceAll(a,b);}
replace('v100.0.13','v'+release);
replace('实体打印 100.0.13','Beta 公测 '+release);
replace('版本 100.0.13 · 实体打印','版本 '+release+' · 公测');
replace('拾光印社 · Instant Film Studio','拾光印社 Beta');
replace('content="Film Studio"','content="拾光 Beta"');
replace('<head>','<head><meta name="robots" content="noindex,nofollow">');
replace('localStorage.getItem(k)','localStorage.getItem("ifs-beta:"+k)');
replace('localStorage.setItem(k,v)','localStorage.setItem("ifs-beta:"+k,v)');
replace("indexedDB.open('IFS_","indexedDB.open('IFS_BETA_");
replace("brand.classList.add('releaseBrand');","brand.classList.add('releaseBrand');const feedback=document.createElement('button');feedback.id='betaFeedback';feedback.type='button';feedback.className='minor';feedback.textContent='意见反馈';feedback.style.cssText='min-height:44px;flex-shrink:0';feedback.onclick=()=>window.open('./feedback.html','_blank','noopener,noreferrer');brand.after(feedback);");
replace('正式版和试用页的本机草稿独立，可通过完整项目转移。','Beta 与正式版的本机数据独立。请勿提交照片或个人隐私。');
// A new Beta project starts with four-corner trim guides. Keep explicit saved choices.
replace("style.value='full';","style.value='corners';");
replace("$('#cropStyle').value=settings.cropStyle==='corners'?'corners':'full';","$('#cropStyle').value=settings.cropStyle==='full'?'full':'corners';");
replace("$('#cropMarks').checked=Boolean(settings.cropMarks);","$('#cropMarks').checked=typeof settings.cropMarks==='boolean'?settings.cropMarks:true;");
const manifest=JSON.parse(read('manifest.webmanifest'));Object.assign(manifest,{name:'拾光印社 Beta',short_name:'拾光 Beta',id:'./',scope:'./',start_url:'./',version:release});
const start=s.indexOf('function initAppShell(){'),end=s.indexOf('function initUnified(){',start);
if(start<0||end<=start)throw Error('Missing shared application shell');
s=s.slice(0,start)+read('beta/update-ui.js')+'\n'+s.slice(end);
s=s.replace('</style>',()=>read('beta/update-ui.css')+'\n'+read('beta/onboarding.css')+'\n</style>');
replace('initDraft();','const betaDraftStartup=initDraft();');
const endOfApp=s.lastIndexOf('})();\n</script>');
if(endOfApp<0)throw Error('Missing main script seal');
s=s.slice(0,endOfApp)+read('beta/onboarding.js')+'\n'+s.slice(endOfApp);
s=s.replaceAll("const CACHE=PREFIX+'${release}'","const RELEASE='${release}'");
const worker=read('beta/worker-template.js').replace('__BETA_RELEASE__','v'+release);
const files={'index.html':s,'manifest.webmanifest':JSON.stringify(manifest,null,2)+'\n','sw.js':worker};
for(const [k,v] of Object.entries(files)){const dest=path.join(__dirname,k);if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==v)throw Error('Outdated '+k);}else fs.writeFileSync(dest,v);}
console.log('Beta shell generated from '+sha);
