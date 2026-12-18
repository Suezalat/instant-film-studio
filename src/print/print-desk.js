// Reuse the bound paper, encoder and crop controls. There is one source for each setting.
let previewWithoutGuides=false;
function initPrintDesk(){
 const desk=$('#physicalOutput'),paper=$('#paperType'),ppi=$('#outputPpi');
 const layout=paper.closest('section.box'),quality=ppi.closest('section.box');
 const crop=$('#cropMarks').closest('label'),preflight=$('#printPreflight97');
 const actions=desk.querySelector('.actionGrid'),help=desk.querySelector('.help');
 const add=(tag,id,label)=>{
  const node=document.createElement(tag);
  if(id)node.id=id;
  if(label)node.textContent=label;
  if(tag==='button')node.type='button';
  return node;
 };
 const controls=add('div','sheetOptions');
 const paperField=paper.parentElement,ppiField=ppi.parentElement;
 paperField.querySelector('label').textContent='打印纸';
 ppiField.querySelector('label').textContent='输出精度';
 for(const [key,p] of Object.entries(PAPERS)){
  const opt=Array.from(paper.options).find(o=>o.value===key);
  if(opt)opt.textContent=key==='4r'?'4R · 6 寸':p.name.split(' / ')[0];
 }
 for(const opt of ppi.options)opt.textContent=opt.value+' PPI';
 controls.append(paperField,ppiField);
 layout.querySelector('summary strong').textContent='方向、间距与留白';
 quality.querySelector('summary strong').textContent='PDF 编码与原图清晰度';
 for(const box of [layout,quality]){
  box.querySelector('details').open=false;
  box.querySelector('.line2').classList.add('singleField');
 }
 const planBox=add('div','paperPlan'),util=add('span','paperUse');
 const compare=add('button','comparePapers','比较纸型'),choices=add('div','paperChoices');
 compare.className='minor';compare.setAttribute('aria-expanded','false');
 compare.setAttribute('aria-controls','paperChoices');choices.hidden=true;
 compare.onclick=async()=>{
  if(archiveBusy())return;
  if(!choices.hidden){closePaperChoices();return;}
  const pending=Symbol();
  choices.pending=pending;
  choices.hidden=false;compare.setAttribute('aria-expanded','true');
  compare.textContent='取消比较';
  choices.replaceChildren(add('p',null,'正在按成品尺寸计算各纸型用纸量…'));
  const valid=()=>choices.pending===pending&&!choices.hidden;
  const options=await paperAlternatives(valid);
  if(!valid())return;
  if(archiveBusy()){closePaperChoices();return;}
  choices.replaceChildren();
  for(const {key,pages,rate,area} of options){
   const chosen=key===paper.value;
   const label=key.toUpperCase()+' · '+pages+' 页 · '+rate+'%';
   const button=add('button',null,label);button.className='minor';button.disabled=archiveBusy();
   button.setAttribute('aria-pressed',String(chosen));
   button.title='总纸张面积 '+Math.round(area/100)+' cm²';
   button.onclick=()=>{
    if(archiveBusy())return;
    closePaperChoices();
    paper.value=key;paper.dispatchEvent(new Event('change',{bubbles:true}));
   };
   choices.append(button);
  }
  const compact=await tighterPlan(valid);
  if(!valid())return;
  if(archiveBusy()){closePaperChoices();return;}
  if(compact){
   const {gap,pages}=compact;
   const btn=add('button','saveSheet','本纸改用 '+gap+' mm 间距 · '+pages+' 页 · 节省 '+(occupiedPageIndices96().length-pages)+' 页');
   btn.className='minor';
   btn.onclick=()=>{
    if(archiveBusy())return;
    $('#gapMm').value=String(gap);
    relayout();msg('已缩小裁切间距，请检查纸边余量并先试印。');
   };
   choices.prepend(btn);
  }
  const assist=add('p',null,options.length?'按总用纸面积从小到大排列，仅显示能放下全部照片的标准纸。百分比为成品面积占比。切换前请确认打印机支持该纸型。':'当前方向下无可用标准纸，请改用智能混排或自定义纸张。');
  choices.prepend(assist);
  choices.hidden=false;compare.textContent='收起纸型';compare.setAttribute('aria-expanded','true');
 };
 planBox.append(util,compare);
 const strip=add('div','sheetOverview');
 const status=add('span','sheetState');
 const summary=$('#preflightSummary97'),warning=$('#preflightRisk97');
 const paperInfo=add('span','sheetSize');
 const marks=add('div','sheetMarks');
 crop.querySelector('span').textContent='裁切线';
 const style=add('select','cropStyle');
 style.className='select';style.setAttribute('aria-label','裁切线样式');
 style.add(new Option('全长虚线','full'));style.add(new Option('仅四角','corners'));
 style.value='full';
 style.addEventListener('change',draw);
 const guide=add('small','trimHint','沿虚线靠近相框的一侧裁切，虚线留在废边上。');
 style.setAttribute('aria-describedby','trimHint');
 const cutOptions=add('div','cutOptions');
 cutOptions.append(crop,style);marks.append(paperInfo,cutOptions,guide);
 const adjust=$('#compatiblePpi98');
 const encoding=add('button','compatiblePdf','改用高质量 JPEG 编码');
 encoding.className='minor';
 encoding.onclick=()=>{
  if(archiveBusy())return;
  $('#pdfEncoding').value='jpeg';
  saveOutputQuality();
 };
 const issue=add('button','visitPrintIssue');
 issue.className='minor';
 const typeIssue=add('button','visitSmallType');
 typeIssue.className='minor';typeIssue.hidden=true;
 typeIssue.onclick=()=>{
  if(archiveBusy())return;
  const item=firstSmallType();
  if(!item)return;
  choosePreviewPhoto(item.record);
  canvasOpen82(item.tool);
 };
 strip.append(status,summary);
 preflight.className='sheetCheck';
 preflight.setAttribute('aria-live','polite');
 preflight.replaceChildren(strip,warning,adjust,encoding,issue,typeIssue);
 const proof=add('button','proofPdfBtn','本页试印 PDF');
 proof.className='minor';
 proof.onclick=()=>exportPDF(pageIndex);
 const pdf=$('#pdfBtn'),print=$('#printBtn'),png=$('#pngBtn'),zip=$('#zipBtn');
 print.textContent='系统打印';
 print.className='minor';
 png.className=zip.className='minor';
 zip.textContent='整批 PNG 包';
 actions.removeAttribute('style');
 actions.replaceChildren(pdf,proof,print,png,zip);
 const notice=add('p','printScaleNote','打印选 100% 实际大小，关闭适合页面和无边距放大。');
 help.textContent='PDF 按实际纸张尺寸生成。PNG 标注输出分辨率，批量 PNG 打包为 ZIP。编号、选中框与安全辅助线不会印出。';
 quality.querySelector('.foldBody').append(help);
 desk.replaceChildren(controls,$('#customPaperBox'),marks,planBox,choices,preflight,actions,notice,layout,quality);
 $('#flowFilm').hidden=true;
 const jump=add('select','sheetJump');
 jump.setAttribute('aria-label','跳转到打印页');
 jump.onchange=()=>{if(!archiveBusy())setPage(Number(jump.value));};
 $('#pageIndicator').after(jump);
 for(const [id,name,arrow] of [['prevPage','上一页','‹'],['nextPage','下一页','›']]){
  const btn=$('#'+id);
  btn.setAttribute('aria-label',name);
  btn.textContent=arrow;
 }
 const tools=$('#paperViewTools46');
 const viewBar=add('div','sheetViewBar');
 const proofView=add('button','proofView','隐藏辅助线');
 proofView.className='minor';
 proofView.setAttribute('aria-pressed','false');
 proofView.onclick=()=>{
  if(archiveBusy())return;
  previewWithoutGuides=!previewWithoutGuides;
  proofView.setAttribute('aria-pressed',String(previewWithoutGuides));
  proofView.textContent=previewWithoutGuides?'显示辅助线':'隐藏辅助线';
  paperPreviewDirty=true;
  refreshPaperPreview();
 };
 const edit=add('button','editOnSheet','编辑所选');
 edit.className='minor';
 edit.onclick=()=>{
  if(archiveBusy()||!selectedPreviewRecord?.img)return;
  canvasOpen82('crop');
 };
 tools.querySelector('summary').textContent='旋转与缩放';
 tools.before(viewBar);
 viewBar.append(edit,proofView,tools);
 $('#paper').setAttribute('aria-label','整页排版预览，点照片可选中，再点编辑进入构图');
}
function closePaperChoices(){
 const choices=$('#paperChoices'),compare=$('#comparePapers');
 if(!choices||choices.hidden)return;
 choices.pending=null;choices.hidden=true;choices.replaceChildren();compare.textContent='比较纸型';compare.setAttribute('aria-expanded','false');
}
function finishedArea(list){
 return list.reduce((sum,r)=>sum+(r.file?filmOf(r).w*filmOf(r).h:0),0);
}
function pageCost(L){
 if(!L)return 0;
 if(L.sheets)return L.sheets.length;
 return new Set(records.flatMap((r,i)=>r.file?[Math.floor(i/L.count)]:[])).size;
}
async function nextPaperFrame(){
 await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
}
async function tighterPlan(valid){
 const L=currentLayout,count=occupiedPageIndices96().length;
 if(!L||count<2||L.baseGap<=2||mismatchedPages().length)return null;
 let best=null;
 for(const gap of [4,3,2]){
  if(gap>=L.baseGap)continue;
  if(records.length>24)await nextPaperFrame();
  if(!valid())return null;
  const alternative=chooseLayout(L.paper,gap),pages=pageCost(alternative);
  if(pages&&pages<(best?.pages||count))best={gap,pages};
  if(pages===1)break;
 }
 return best;
}
async function paperAlternatives(valid){
 const result=[],occupied=finishedArea(records);
 for(const [key,paper] of Object.entries(PAPERS)){
  if(records.length>24)await nextPaperFrame();
  if(!valid())return [];
  const L=chooseLayout(paper);
  if(!L)continue;
  if(L.sheets&&L.sheets.some(s=>s.records.some((r,i)=>r.cardOrient!=='auto'&&r.cardOrient!==s.cards[i].mode)))continue;
  if(!L.sheets&&records.some(r=>r.file&&r.cardOrient!=='auto'&&r.cardOrient!==L.cards[0].mode))continue;
  const pages=pageCost(L);
  if(!pages)continue;
  const area=pages*L.PW*L.PH;
  result.push({key,pages,rate:Math.round(100*occupied/area),area});
 }
 return result.sort((a,b)=>a.area-b.area||a.pages-b.pages);
}
function sizeFitHint(){
 const paper=paperSpec(),mode=$('#cardOrientMode').value;
 if(!paper)return '';
 const items=records.filter(r=>r.file).map((r,i)=>printItem(r,i,mode));
 const blocked=items.find(item=>!fitsPrint(item,paper.wide,paper.short)&&!fitsPrint(item,paper.short,paper.wide));
 if(!blocked)return '当前纸张放不下所选成品，请换纸或调整摆放方向。';
 const f=filmOf(blocked.r);
 return '第 '+(blocked.index+1)+' 张 '+PRINT_LABELS[sizeKeyOf(blocked.r)]+'（'+dimStr(f.w)+' × '+dimStr(f.h)+' mm）放不下。请换纸或改尺寸，照片已保留。';
}
function firstSmallType(){

 let number=0;
 for(const record of records){
  if(!record.img)continue;
  number++;
  const f=filmOf(record);
  if(f.photoY+f.imgH>=f.h-.05)continue;
  const layout=frameRows103(f,record,record.frameStyle,!!TRAVEL_STAMPS64[record.numberReplacement]);
  const tool=smallBandTool(layout);
  if(tool)return {record,number,tool};
 }
 return null;
}
function preflight97(L,total=0,pending=0,bad=[],outside=[],risk=[],inside=0){
 const status=$('#sheetState'),summary=$('#preflightSummary97'),warning=$('#preflightRisk97');
 const adjust=$('#compatiblePpi98'),encoding=$('#compatiblePdf'),issue=$('#visitPrintIssue');
 const ppi=outputPpi(),overLimit=!!L&&!outputFits(L,ppi);
 const noPdf=pdfEncoding()==='lossless'&&typeof CompressionStream==='undefined';
 const pages=occupiedPageIndices96().length,proof=$('#proofPdfBtn');
 const jump=$('#sheetJump'),count=getPageCount();
 if(jump.options.length!==count){
  jump.replaceChildren(...Array.from({length:count},(_,i)=>new Option('第 '+(i+1)+' / '+count+' 页',String(i))));
 }
 if(jump.value!==String(pageIndex))jump.value=String(pageIndex);
 const clear=$('#clearAll');
 const countOnSheet=pageRecords(pageIndex).filter(r=>r.file).length;
 clear.disabled=!countOnSheet||exportInProgress;
 clear.textContent=countOnSheet?'移除第 '+(pageIndex+1)+' 页的 '+countOnSheet+' 张照片':'移除当前页照片';
 jump.hidden=count<=1;
 $('#pageIndicator').hidden=!jump.hidden;
 const blockers=outside.length?outside:bad;
 const blocked=!L||!total||pending>0||blockers.length>0||overLimit;
 const small=!blocked&&firstSmallType(),typeButton=$('#visitSmallType');
 typeButton.hidden=!small;typeButton.disabled=exportInProgress;
 const needsCheck=risk.length>0||noPdf||!!small;
 const notes=[];
 const pageList=indices=>indices.length>3?
  '第 '+indices.slice(0,3).join('、')+' 页等 '+indices.length+' 页':'第 '+indices.join('、')+' 页';
 if(!L){
  notes.push(!paperSpec()?'自定义纸张宽高需在 60–420 mm 之间。':
   !(Number($('#gapMm').value)>=1&&Number($('#gapMm').value)<=12)?'卡片间距需在 1–12 mm 之间。':
   sizeFitHint());
 }else{
  if(pending)notes.push(pending+' 张照片未解码，请重新导入。');
  if(outside.length)notes.push(pageList(outside)+'成品超出纸面，请检查打印补偿或改用更大的纸张。');
  if(bad.length)notes.push(pageList(bad)+'方向冲突，请调整卡片方向或照片的固定朝向。');
  if(risk.length&&!outside.length)notes.push(pageList(risk)+'可能因进纸偏差截边，建议先试印。');
  if(small){
   const field=small.tool==='stamp'?'印戳':'文字';
   notes.push('第 '+small.number+' 张的'+field+'偏小，建议缩短内容或先试印。');
   typeButton.textContent='调整第 '+small.number+' 张'+field;
  }
  if(noPdf)notes.push('浏览器不支持无损 PDF，可改用 JPEG 编码或导出 PNG。');
 }
 const compatible=overLimit&&OUTPUT_PPIS.filter(p=>p<ppi&&outputFits(L,p)).pop();
 if(overLimit)notes.unshift(compatible?'当前精度超出本机画布限制。':'本机无法按此纸型生成文件，请改用较小纸型或电脑。');
 adjust.hidden=!compatible;
 if(compatible){
  adjust.textContent='改用 '+compatible+' PPI';
  adjust.onclick=()=>{
   if(archiveBusy())return;
   $('#outputPpi').value=String(compatible);
   saveOutputQuality();
  };
 }
 encoding.hidden=!L||!noPdf;
 const checkPages=blockers.length?blockers:risk;
 const other=checkPages.find(n=>n>pageIndex+1)||checkPages[0];
 issue.hidden=!other||other===pageIndex+1;
 if(!issue.hidden){
  issue.textContent='查看第 '+other+' 页';
  issue.onclick=()=>setPage(other-1);
 }
 $('#printPreflight97').dataset.state=blocked?'blocked':needsCheck?'review':'ready';
 status.textContent=blocked?'待调整':needsCheck?'请检查':'可导出';
 summary.textContent=L?total+' 张照片 · '+pages+' 页 · '+sheetSummary(L):'排版不可用';
 const hasPhotos=records.some(r=>r.file),showUse=L&&pages;
 $('#paperPlan').hidden=!hasPhotos;
 $('#comparePapers').disabled=exportInProgress;
 $('#paperUse').textContent=showUse?'整批纸面利用率 '+Math.round(100*finishedArea(records)/(pages*L.PW*L.PH))+'%':'查看能放下整批照片的纸型';
 warning.textContent=notes.join(' ');
 warning.hidden=!notes.length;
 const size=(w,h)=>dimStr(w)+' × '+dimStr(h)+' mm';
 const f=filmOf(records.find(r=>r.file)),mixed=sizeCounts(records).size>1;
 const specs=mixed?(L?'本页 '+sizeSummary(pageRecords(pageIndex)):'整批 '+sizeSummary(records)):'成品 '+size(f.w,f.h);
 $('#sheetSize').textContent=L?'纸张 '+size(L.PW,L.PH)+' · '+(L.PW>=L.PH?'横向':'竖向'):'请调整纸型或方向';
 $('#sheetSize').title=specs;
 const enabled=$('#cropMarks').checked;
 $('#cropStyle').disabled=!enabled||exportInProgress;
 $('#trimHint').hidden=!enabled||$('#cropStyle').value!=='full';
 $('#printScaleNote').textContent=specs+'。'+(mixed?'自动补位，打印顺序可能变化。':'')+'打印选 100% 实际大小，关闭适合页面和无边距放大。';
 $('#pdfBtn').textContent=pages>1?'导出 PDF · '+pages+' 页':'导出 PDF';
 $('#printBtn').textContent=pages>1?'整批打印':'系统打印';
 proof.hidden=count<=1;
 proof.disabled=blocked||noPdf||!inside||exportInProgress;
 proof.textContent='试印第 '+(pageIndex+1)+' 页 PDF';
 $('#editOnSheet').disabled=!selectedPreviewRecord?.img||!L||exportInProgress;
 $('#editOnSheet').textContent=selectedPreviewRecord?'编辑第 '+(records.filter(r=>r.img).indexOf(selectedPreviewRecord)+1)+' 张':'编辑所选';
 $('#proofView').disabled=!L||exportInProgress;
 jump.disabled=exportInProgress;
 return {overLimit,noPdf};
}
initPrintDesk();
