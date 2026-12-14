// Deterministic offline entry point. The ordered sources share one private closure.
'use strict';
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const sources=path.join(root,'src','print');
const target=path.join(root,'offline-test','index.html');
const order=[
  'state','appearance','effects','packing','layout','photo-slots','import','renderer','preview',
  'export','projects','actions','selection','legacy-project','offline','workspace',
  'navigation','presets','color-editor','tools','stamps','guide','history-batch',
  'editor','mobile','frames','print-desk','recovery','start'
];
const read=name=>fs.readFileSync(path.join(sources,name),'utf8').replace(/\r\n/g,'\n');
const marker='/*__PRINT_SOURCES__*/';
const template=read('shell.html'),cssMarker='/*__DESK_CSS__*/';
if(template.split(cssMarker).length!==2)throw Error('Expected one desk style marker');
const shell=template.replace(cssMarker,()=>read('desk.css'));
if(shell.split(marker).length!==2)throw Error('Expected one source marker');
const files=order.map(name=>name+'.js');
if(fs.readdirSync(sources).some(name=>name.endsWith('.js')&&!files.includes(name)))throw Error('Unlisted print source');
const html=shell.replace(marker,()=>files.map(read).join('\n').trimEnd());
new vm.Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')),{filename:target});
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==html)throw Error('Rebuild with node scripts/build-print.cjs');
}else fs.writeFileSync(target,html);
