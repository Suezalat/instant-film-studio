'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const channel=require('../scripts/production-channel.cjs');
test('formal landing markup is a reversible projection and Beta is untouched',()=>{
 const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const beta=fs.readFileSync(path.join(root,'beta/index.html'),'utf8');
 const expected=channel.mode(root);
 assert.equal(html.includes('data-ifs-production-hold="1"'),expected==='beta');
 if(expected==='beta')assert.match(html,/http-equiv="refresh" content="0; url=\.\/beta\//);
 assert.equal(channel.removeHold(channel.holdHTML(channel.removeHold(html))),channel.removeHold(html));
 assert.equal(channel.removeHold(beta),beta);
});
test('hold worker redirects only old app navigations, keeps the old cache, and respects rollback',async()=>{
 const events={};let released=false,skip=0,claim=0,waiting,net=0;
 vm.runInNewContext(channel.holdWorker(),{
  URL,Request,Response,AbortController,setTimeout,clearTimeout,
  self:{registration:{scope:'https://example.test/studio/'},skipWaiting:async()=>{skip++;},clients:{claim:async()=>{claim++;}},addEventListener:(k,f)=>events[k]=f},
  caches:new Proxy({}, {get(){throw Error('Must not touch old caches');}}),
  fetch:async url=>{net++;return typeof url==='string'?new Response(JSON.stringify({mode:released?'formal':'beta'})):new Response('formal-version');}
 });
 for(const name of ['install','activate']){events[name]({waitUntil(p){waiting=p}});await waiting;}
 assert.equal(skip,1);assert.equal(claim,1);
 const probe=(path,method='GET',mode='navigate')=>{let answer;events.fetch({request:{url:'https://example.test'+path,method,mode},respondWith(x){answer=x}});return answer;};
 for(const u of ['/studio/','/studio/index.html','/studio/?old=12']){
  const r=await probe(u);assert.equal(r.status,302);assert.equal(r.headers.get('location'),'https://example.test/studio/beta/');
 }
 for(const u of ['/studio/beta/','/studio/beta/feedback.html','/studio/offline-test/','/studio/icon-180.png','/invented/']){
  assert.equal(probe(u),undefined);
 }
 assert.equal(probe('/studio/','POST'),undefined);
 assert.equal(probe('/studio/','GET','cors'),undefined);
 assert.equal(net,3);
 released=true;assert.equal(await (await probe('/studio/')).text(),'formal-version');
});
