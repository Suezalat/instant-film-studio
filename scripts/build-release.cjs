// Promote a checked print build to the production scope. Do not copy preview
// storage prefixes, cache names or parent-relative icon paths to the root.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const channelMode=require('./production-channel.cjs');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');
execFileSync(process.execPath,[path.join(__dirname,'build-print.cjs'),'--check'],{cwd:root});
const version='100.0.11';
const preview=read('offline-test/index.html');
const channel=preview.match(/<meta name="ifs-release" content="(v100-rc10-l\.0\.(\d+))"/);
if(!channel)throw Error('Unknown preview release');
function apply(source,edits){
 for(const [expected,value] of edits){
  if(!source.includes(expected))throw Error('Unexpected build input: '+expected);
  source=source.replaceAll(expected,()=>value);
 }
 return source;
}
const manifest=JSON.parse(read('manifest.webmanifest'));
manifest.name='拾光印社 · Instant Film Studio';
manifest.short_name='拾光印社';
manifest.description='逐张设置相框尺寸、胶片风格和印戳，自动混排并按实物尺寸打印。';
manifest.version=version;
const html=apply(preview,[
 [channel[1],'v'+version],
 ['V100-RC10-L 实体打印测试','实体打印 '+version],
 ['版本 100.0-RC10-L · 修订 '+channel[2]+' · 离线测试','版本 '+version+' · 实体打印'],
 ['../icon-180.png','./icon-180.png'],
 ["'ifs-offline-test:'+k","k"],
 ['IFS_OFFLINE_TEST_','IFS_'],
 ['测试版独立本机字体库','本机字体库'],
 ['离线测试与字体','离线与字体'],
 ['V100-RC10-L · GitHub 直连离线测试','拾光印社 · Instant Film Studio '+version+' · 离线使用'],
 ['只从当前 GitHub Pages 站点','只从当前站点'],
 ['首次通过 GitHub Pages 联网访问','首次联网访问'],
 ['滤镜、LUT、贴纸和导出','滤镜、LUT 和导出'],
 ['测试版草稿与正式版隔离。','正式版和试用页的本机草稿独立，可通过完整项目转移。'],
 ['请从 HTTPS 测试站点','请从 HTTPS 站点'],
 ["text.includes('V100-RC10-L')","JSON.parse(text).version===release.slice(1)"],
 ["correct?'测试版'","correct?'版本一致'"],
 ['测试版不附带字体二进制文件。','应用不附带字体二进制文件。']
]);
const worker=apply(read('offline-test/sw.js'),[
 ['Isolated V100-RC10-L cache; does not delete formal release caches.','Production cache. Keep installed app data and all other scopes.'],
 ['ifs-offline-test:','ifs-shell:'],[channel[1],'v'+version],['../icon-','icon-']
]);
if(/ifs-offline-test:|IFS_OFFLINE_TEST_|RC10-L|\.\.\/icon-|离线测试|测试版/.test(html+worker))throw Error('Preview configuration in production');
new vm.Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')));
new vm.Script(worker);
if(process.argv.includes('--print-formal-worker')){process.stdout.write(worker);process.exit(0);}
const hold=channelMode.mode(root)==='beta';
for(const [name,data] of Object.entries({'index.html':hold?channelMode.holdHTML(html):html,'sw.js':hold?channelMode.holdWorker():worker,'manifest.webmanifest':JSON.stringify(manifest,null,2)+'\n'})){
 if(process.argv.includes('--check')){
  if(read(name)!==data)throw Error('Rebuild '+name+' with node scripts/build-release.cjs');
 }else fs.writeFileSync(path.join(root,name),data);
}
console.log('Production '+version+' from '+channel[1]);
