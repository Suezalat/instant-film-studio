// Generate synthetic A4 exports with actual app handlers. Run tests/verify-a4.py on this directory.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {studio,photo}=require('./studio-dom.cjs');
async function capture(source,dir){
  fs.mkdirSync(dir,{recursive:true});
  const {api,$,env,flush,downloads}=studio(source);
  const input=$('#batchInput');
  input.files=Array.from({length:4},(_,i)=>photo(i));
  await input.importChange({target:input});
  for(let i=0;api.importing && i<300;i++)await new Promise(resolve=>setTimeout(resolve,20));
  await flush();
  assert.equal(api.records.filter(r=>r.img).length,4);
  $('.canvasSave76').click();
  await flush();
  assert.equal($('#pinnedPreview').dataset.view,'paper');
  const layout={};
  for(const [group,gapMm,cutGapTarget] of [['dense','1','1'],['default','4','6']]){
    for(const [key,v] of Object.entries({paperType:'a4',cardOrientMode:'portrait',outputPpi:'300',pdfEncoding:'lossless',gapMm,cutGapTarget})){
      $('#'+key).value=v;
    }
    $('#gapMm').dispatchEvent(new env.Event('change'));
    await flush();
    const {PW,PH,count}=api.layout;
    const cards=api.cards.filter(Boolean);
    layout[group]={PW,PH,count,cards,gapMm,cutGapTarget};
    for(const checked of [false,true]){
      const toggle=$('#cropMarks');
      toggle.checked=checked;
      toggle.dispatchEvent(new env.Event('change'));
      for(const ext of ['png','pdf']){
        const button=$('#'+ext+'Btn');
        assert.equal(button.disabled,false);
        await button.onclick();
        const result=downloads.shift();
        assert.ok(result?.name.endsWith('.'+ext),$('#message').textContent);
        fs.writeFileSync(path.join(dir,group+'-'+(checked?'on':'off')+'.'+ext),Buffer.from(await result.blob.arrayBuffer()));
      }
    }
  }
  fs.writeFileSync(path.join(dir,'layout.json'),JSON.stringify(layout,null,2)+'\n');
  console.log(source,layout);
}
if(require.main===module){
  const [dir,source='offline-test/index.html']=process.argv.slice(2);
  assert.ok(dir,'Pass a scratch output directory');
  capture(source,dir).catch(err=>{console.error(err);process.exitCode=1;});
}
