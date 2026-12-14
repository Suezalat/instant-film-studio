'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');
const files=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable.png','FONT-LICENSES.md','release-sources.json'];
const contents=Object.fromEntries(files.map(n=>[n,fs.readFileSync(path.join(root,n))]));
const html=contents['index.html'].toString('utf8'),worker=contents['sw.js'].toString('utf8');
const version=html.match(/版本\s+(\d+\.\d+\.\d+)\s+·/)?.[1];
const pageVersion=html.match(/<meta name="ifs-release" content="v(\d+\.\d+\.\d+)"/)?.[1];
const cacheVersion=worker.match(/const CACHE=PREFIX\+'v(\d+\.\d+\.\d+)'/)?.[1];
if(!version||version!==pageVersion||version!==cacheVersion)throw Error('Version mismatch between HTML and service worker; refusing mixed release');
const sources=JSON.parse(contents['release-sources.json']);
if(sources.schema!==1)throw Error('Unsupported release source schema');
for(const key of ['primary','source','mainland','codeMirror']){
 const val=sources[key];if(val===null&&['mainland','codeMirror'].includes(key))continue;
 const u=new URL(val);if(u.protocol!=='https:'||u.username||u.password||u.hash||u.search)throw Error('Invalid HTTPS source: '+key);
}
const manifest=JSON.parse(contents['manifest.webmanifest']);
for(const icon of manifest.icons)if(!files.includes(icon.src.replace(/^\.\//,'')))throw Error('Manifest references missing asset');
let commit=null;try{commit=cp.execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();}catch{}
const hashes=Object.fromEntries(files.map(n=>[n,{bytes:contents[n].length,sha256:crypto.createHash('sha256').update(contents[n]).digest('hex')}]));
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const n of files)fs.writeFileSync(path.join(out,n),contents[n]);
fs.writeFileSync(path.join(out,'release.json'),JSON.stringify({schema:1,version,commit,files:hashes},null,2)+'\n');
console.log('Prepared version '+version+'; '+files.length+' verified assets; commit '+(commit||'unknown'));
