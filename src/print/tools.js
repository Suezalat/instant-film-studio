// V62: focused workflow, no experimental lightbox. Keep rendering and record handlers intact.
function initCompact62(){
 const head=$('#pinnedPreview'),scroll=$('#workflowScroll'),edit=$('#flowEdit'),batch=$('#flowBatch'),film=$('#filmPriority46'),nav=$('.workflowShortcuts');
 const frame=$('#frameStyleBox'),look=$('#filmBox'),rotate=$('#batchRotate90').closest('div.box');
 if(!head||!scroll||!edit||!batch||!film||!nav||!frame||!look||!rotate)throw Error('V62 workflow anchors unavailable');
 // Keep batch styles with the corresponding editing task, not in the archive tab.
 const createSection=(id,title,stage,child)=>{const n=document.createElement('section');n.id=id;n.className='flowSection printOnly62';n.dataset.stages47=stage;const h=document.createElement('h2');h.textContent=title;n.append(h,child);edit.after(n);return n;};
 const appearance=createSection('batchAppearance62','批量外观','appearance',frame);appearance.classList.remove('printOnly62');frame.classList.add('printOnly62');
 const color=createSection('batchColor62','批量预设与后续照片','color',look);
 appearance.append($('#captionSettings'),rotate);rotate.classList.remove('printOnly62');
 const changeTitle=(n,t)=>{const h=n.querySelector('.itemHead strong');if(h)h.textContent=t;};
 changeTitle(frame,'整批相框与颜色');changeTitle(look,'批量胶片预设');changeTitle(rotate,'批量旋转');
 const order=batch.querySelector('h2');if(order)order.textContent='照片整理';
 const scope=document.createElement('p');scope.className='filmNote scope62';scope.textContent='此处管理照片批次、顺序及重复照片检查。';order?.after(scope);
 const groupNote=document.createElement('p');groupNote.className='filmNote scope62';groupNote.textContent='当前照片的滤镜在上方调整；这里集中批量胶片预设。';color.querySelector('h2').after(groupNote);
 // Route legacy shortcuts to the actual visible workspace.
 const oldJump=quickJump;quickJump=function(el){if(el&&el.closest){const stage=el.closest('#batchAppearance62')?'相纸与外观':el.closest('#batchColor62')?'胶片与色彩':null;if(stage){const btn=nav.querySelector('button[aria-label="'+stage+'"]');if(btn)btn.click();const group=el.closest('.box');const fold=group?.querySelector(':scope>details.foldGroup');if(fold)fold.open=true;let p=el;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}if(el.scrollIntoView)el.scrollIntoView({block:'nearest'});return;}}return oldJump(el);};
 // Keep existing selection and page controls, hide redundant arrows only when a page cannot change.
 const pg=$('#pageIndicator').parentElement,prev=$('#prevPage'),next=$('#nextPage');
 function pageState(){const single=getPageCount()<=1;pg.classList.toggle('onePage62',single);prev.setAttribute('aria-hidden',String(single));next.setAttribute('aria-hidden',String(single));}
 new MutationObserver(pageState).observe($('#pageIndicator'),{childList:true,characterData:true,subtree:true});pageState();
 const selector=$('#uPhoto'),selectionRow=selector.parentElement;
 function selectionState(){const single=selector.options.length<=2;selectionRow.classList.toggle('onePhoto62',single);for(const id of ['uPrev','uNext'])$('#'+id).setAttribute('aria-hidden',String(single));}
 new MutationObserver(selectionState).observe(selector,{childList:true,subtree:true});selectionState();
 // Clean navigation: appearance -> color -> creative -> organize -> output -> project.
 function navState(){const labels={'相纸与外观':'外观','胶片与色彩':'胶片','整理当前照片':'整理','排版与输出':'输出','项目与备份':'项目'};for(const [aria,name] of Object.entries(labels)){const b=nav.querySelector('button[aria-label="'+aria+'"]');if(b){b.textContent=name;nav.append(b);}}}
 navState();
 // Place the existing digital layout tab first inside Creative; keep default Style entry available.
 const shortcuts=head.querySelector('.creativeAccess56');if(shortcuts){const update=()=>shortcuts.classList.toggle('inactive62',scroll.dataset.step47!=='decorate');new MutationObserver(update).observe(scroll,{attributes:true,attributeFilter:['data-step47']});update();}
 const css=document.createElement('style');css.textContent=
 '#workflowScroll .printOnly62[hidden]{display:none!important}'+
 '#workflowScroll #batchAppearance62,#workflowScroll #batchColor62{padding:7px 8px;margin:6px 0;background:transparent;border:0}'+
 '#workflowScroll #batchAppearance62>h2,#workflowScroll #batchColor62>h2{font-size:13px;color:#bcb0a3;margin:4px 2px 6px}'+
 '#workflowScroll .scope62{font-size:11px;line-height:1.4;margin:4px 2px 8px}'+
 '#workflowScroll .flowSection{border:0;background:transparent;padding:5px 7px;margin:0 0 7px}'+
 '#workflowScroll .flowSection .box:has(>details.foldGroup){margin:5px 0!important;min-width:0;border:1px solid #3c3e44;border-radius:9px;background:#1b1d22!important}'+
 '#workflowScroll .flowSection .box:has(>details.foldGroup){padding:0!important}'+
 '#workflowScroll .flowSection .box>details.foldGroup{margin:0;border:0;padding:0;background:transparent}'+
 '#workflowScroll .flowSection .box>details.foldGroup>summary{padding:10px 11px;min-height:44px;box-sizing:border-box}'+
 '#workflowScroll .flowSection .box>details.foldGroup>.foldBody{padding:6px 11px 11px}'+
 '#workflowScroll .flowSection .box>details.foldGroup>summary .itemHead{margin:0;gap:6px;flex-wrap:nowrap}'+
 '#workflowScroll .flowSection .box>details.foldGroup>summary .itemHead>strong{font-size:13px;line-height:1.35;letter-spacing:0;white-space:normal;flex:0 1 auto;min-width:0}'+
 '#workflowScroll .flowSection .box>details.foldGroup>summary .smallTag{display:none!important}'+
 '#workflowScroll .flowSection .box>details.foldGroup>summary .compactValue46{font-size:11px;max-width:54%}'+
 '#workflowScroll .choice46{margin:5px 0;background:#1b1d22}#workflowScroll .choice46>summary{padding:8px 10px;min-height:44px}'+
 '#workflowScroll .choice46>summary strong{font-size:13px;white-space:normal;max-width:54%}'+
 '#pinnedPreview .workflowBar{gap:4px;min-height:31px}#pinnedPreview .releaseBrand{font-size:14px}'+
 '#pinnedPreview .mode46{margin:3px 0;gap:5px}#pinnedPreview .mode46 button{min-height:32px;padding:4px 7px}'+
 '#pinnedPreview .workflowSelect{margin:3px 0!important;gap:4px!important}#pinnedPreview .workflowSelect button,#pinnedPreview .workflowSelect select{min-height:40px}'+
 '#pinnedPreview #frontImport{padding:5px 8px;font-size:12px}#pinnedPreview .workflowSelect select{font-size:16px;text-overflow:ellipsis}'+
 '#paperPinned46 .pageNavigator.onePage62{margin:0;padding:0;min-height:0;font-size:11px}#paperPinned46 .pageNavigator.onePage62 :is(#prevPage,#nextPage){display:none!important}'+
 '#paperPinned46 .pageNavigator.onePage62 #pageIndicator{font-size:11px;line-height:1.25}'+
 '#paperPinned46 #paperViewTools46>summary{font-size:11px;padding:3px 5px;min-height:24px}'+
 '#pinnedPreview .workflowSelect.onePhoto62 :is(#uPrev,#uNext){display:none!important}'+
 '#pinnedPreview #message{font-size:11px;max-height:2.8em;line-height:1.4;margin:2px 0;overflow-wrap:anywhere}'+
 '#pinnedPreview .creativeAccess56.inactive62{display:none!important}'+
 '#pinnedPreview .creativeAccess56 button{min-height:34px}'+
 '.workflowShortcuts{padding:4px 0;gap:4px}.workflowShortcuts button{min-height:44px;font-size:12px}'+
 '@media(max-width:360px){#pinnedPreview .releaseBrand{font-size:12px}.workflowShortcuts button{font-size:11px}#pinnedPreview #frontImport{font-size:11px;padding:4px 6px}}'+
 '@media(max-height:650px) and (orientation:portrait){#paperPinned46 .stage{height:clamp(80px,22dvh,175px)}#pinnedPreview .mode46 button{min-height:30px}}';
 document.head.append(css);
}
initCompact62();
// V63: retire serial/archive UI while preserving old project and ledger data.
function initStamp63(){
 const hide=n=>{if(n)n.classList.add('retired63');};
 hide($('#archiveGlobal'));hide($('#seriesStart').closest('.line2'));hide($('#numberWarning'));hide($('#historySearch').closest('details'));hide($('#mergeProjectLedger').closest('label'));hide($('#batchShowNumber').closest('div'));hide($('#showArchiveNumbers'));hide($('#hideArchiveNumbers'));
 const batchBox=$('#newBatch').closest('section.box');batchBox.querySelector('.itemHead strong').textContent='批次管理';$('#newBatch').textContent='新建下一批';$('#sortMethod').querySelector('option[value=number]')?.remove();
 const stampSelect=$('#batchNumberReplacement'),stampLine=stampSelect.closest('.line2'),stampButtons=$('#applyNumberBadgeBatch').closest('.miniBtns'),stampNote=$('#numberBadgeStatus');
 const heading=stampLine.previousElementSibling.previousElementSibling.previousElementSibling; // legacy heading/note group
 const body=stampLine.parentElement;const before=[stampLine.previousElementSibling,stampLine.previousElementSibling?.previousElementSibling,heading,heading?.previousElementSibling];before.forEach(hide);
 const stampBox=document.createElement('div');stampBox.className='box';stampBox.id='stampBatch63';stampBox.innerHTML='<div class="itemHead"><strong>相框印戳</strong></div><p class="filmNote">图案与地名组成纪念章，可编辑主标题、副标题及字体。</p>';
 stampSelect.innerHTML=stampOptions64(archiveReplacementDefault);
 stampSelect.closest('div').querySelector('label').textContent='印戳样式';stampSelect.value=archiveReplacementDefault;
 stampBox.append(stampLine,stampButtons,stampNote);$('#batchAppearance62').append(stampBox);
 stampNote.textContent='默认不使用印戳；按类别选择图案和文字。';$('#applyNumberBadgeBatch').textContent='确认应用到全部及后续照片';
 $('#applyNumberBadgeBatch').onclick=()=>{if(archiveBusy())return;const loaded=records.filter(r=>r.img);if(!confirm('将此印戳应用到 '+loaded.length+' 张已导入照片，并作为后续导入默认设置？'))return;archiveDefault=false;archiveBadgeDefault=false;archiveReplacementDefault=NUMBER_REPLACEMENTS[stampSelect.value]?stampSelect.value:'none';batchStamp66=cleanStamp66(pendingStamp66);for(const r of records){r.archive=false;r.showNumber=false;r.numberReplacement=archiveReplacementDefault;r.stamp66=cleanStamp66(batchStamp66);}buildSlots();draw();stampNote.textContent='已应用当前批次及后续导入照片。';$('#batchNumberReplacement').dispatchEvent(new Event('stamprestore66'));msg(stampNote.textContent);};
 $('#captionSettings').querySelector('.itemHead strong').textContent='第二行内容';$('#captionSettings').querySelector('.filmNote').textContent='统一拍摄参数、短标题、胶片风格或留空；保留每张照片独立拍摄日期。';
 const mode=$('#batchCaptionMode'),txt=$('#batchCaptionText');const toggle=()=>{txt.closest('div').hidden=mode.value!=='title';};mode.addEventListener('change',toggle);toggle();
 $('#applyCaptionBatch').textContent='应用到全部已导入照片';
 const css=document.createElement('style');css.textContent='.retired63{display:none!important}#batchAppearance62 .box{min-width:0}#batchAppearance62 .box .line2{grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr))}#batchAppearance62 .box button{min-height:44px}#batchAppearance62 .box .smallTag{display:none!important}#batchAppearance62 .box{margin:6px 0!important}#stampBatch63 .line2{display:block}';document.head.append(css);
}
initStamp63();
