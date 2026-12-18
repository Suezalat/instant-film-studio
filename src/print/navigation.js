// Release identity and focused tool navigation. No changes to image or print rendering.
function initWorkflow47(){
 const head=$('#pinnedPreview'),scroll=$('#workflowScroll'),nav=$('.workflowShortcuts'),edit=$('#flowEdit'),film=$('#filmPriority46'),batch=$('#flowBatch'),paper=$('#flowFilm'),out=$('#flowOutput'),project=$('#flowProject'),maintenance=$('#flowMaintenance');
 const brand=head.querySelector('.workflowBar strong');brand.textContent='拾光印社 · Instant Film Studio';brand.classList.add('releaseBrand');
 const appInfo=document.createElement('p');appInfo.className='filmNote';appInfo.textContent='拾光印社 · Instant Film Studio · 版本 100.0-RC10-L · 修订 10 · 离线测试 · 本机照片处理';maintenance.prepend(appInfo);const license72=document.createElement('p');license72.className='filmNote';license72.innerHTML='本地字体模式：不请求网络字体。保留原字体选项及系统回退；可在「离线测试与字体」导入合法本地字体文件。测试版不附带字体二进制文件。';appInfo.after(license72);
 const labelMap={appearance:'相纸与外观',color:'胶片与色彩',organize:'整理当前照片',output:'排版与输出',project:'项目与备份'};
 const items=[['appearance','外观'],['color','胶片'],['organize','整理'],['output','输出'],['project','项目']];
 const lut=$('#lutUpload').closest('.box');lut.id='lutPanel47';

 for(const [el,stages] of [[film,'appearance'],[edit,'appearance color organize'],[batch,'organize'],[paper,'output'],[out,'output'],[project,'project'],[maintenance,'project']])el.dataset.stages47=stages;
 // Preserve native controls and their event handlers. Only visibility changes by tool category.
 const css=document.createElement('style');css.textContent=`
 #pinnedPreview .releaseBrand{font-size:15px;letter-spacing:.1px;color:#f2eee8;line-height:1.18;flex:0 1 auto;min-width:0;white-space:normal}#pinnedPreview .workflowBar{gap:5px}#workflowCount{font-size:10px;white-space:nowrap}#pinnedPreview #workflowViewToggle,#pinnedPreview #appActivate{flex:none;white-space:normal;max-width:88px}#pinnedPreview #frontImport{font-weight:650}
 #workflowScroll[data-step47] .controls>section.box:not([data-stages47]){display:none!important}
 #workflowScroll[data-step47=appearance] [data-stages47]:not([data-stages47~=appearance]),#workflowScroll[data-step47=color] [data-stages47]:not([data-stages47~=color]),#workflowScroll[data-step47=organize] [data-stages47]:not([data-stages47~=organize]),#workflowScroll[data-step47=decorate] [data-stages47]:not([data-stages47~=decorate]),#workflowScroll[data-step47=output] [data-stages47]:not([data-stages47~=output]),#workflowScroll[data-step47=project] [data-stages47]:not([data-stages47~=project]){display:none!important}
 #workflowScroll[data-step47=appearance] .choice46:is([data-choice46=look],[data-choice46=strength],[data-choice46=lut],[data-choice46=photo-manage]),#workflowScroll[data-step47=appearance] :is(#quickEditor,#lutPanel47){display:none!important}
 #workflowScroll[data-step47=color] .choice46:not(:is([data-choice46=look],[data-choice46=strength],[data-choice46=lut])),#workflowScroll[data-step47=organize] .choice46:not(:is([data-choice46=photo-manage])),#workflowScroll[data-step47=organize] :is(#quickEditor,#lutPanel47){display:none!important}

 #workflowScroll[data-step47=output] #printStudio{display:none!important}#flowOutput>section.preview{padding:0!important;margin:0!important;border:0;box-shadow:none;background:transparent}
 #workflowScroll .flowSection{margin-bottom:8px}#workflowScroll .controls{padding:4px 0}#flowEdit>h2,#flowOutput>h2{font-size:14px;margin:2px 4px 8px}#flowEdit .choice46{margin:5px 0}
 .workflowShortcuts{gap:3px;padding:5px 0;justify-content:space-between}.workflowShortcuts button{flex:1 1 0;min-width:0;min-height:44px;padding:5px 2px;white-space:nowrap;border:1px solid transparent;background:#202229;color:#bcb9b2;font-size:12px;border-radius:8px}.workflowShortcuts button[aria-pressed=true]{background:#e0c3a6;color:#211b16;border-color:#e0c3a6;font-weight:700}.workflowShortcuts button[hidden]{display:none!important}.workflowShortcuts button:focus-visible{outline:2px solid #e0c3a6;outline-offset:-2px}
 @media(max-width:360px){#pinnedPreview .releaseBrand{font-size:13px}#workflowCount{font-size:9px}.workflowShortcuts button{font-size:11px}}
 @media(max-height:520px) and (orientation:landscape){#pinnedPreview .releaseBrand{font-size:12px}.workflowShortcuts button{min-height:34px}}
 `;document.head.append(css);
 nav.replaceChildren();const tabs=new Map();let active='appearance';
 function go(key,reset=true){active=key;scroll.dataset.step47=key;edit.querySelector('h2').textContent=labelMap[key]||'照片编辑';out.querySelector('h2').textContent=(labelMap[key]||'排版与输出');for(const [k,b] of tabs)b.setAttribute('aria-pressed',String(k===key));if(reset)scroll.scrollTop=0;}
 for(const [k,label] of items){const b=document.createElement('button');b.type='button';b.className='minor';b.textContent=label;b.setAttribute('aria-label',labelMap[k]);b.onclick=()=>go(k);tabs.set(k,b);nav.append(b);}

 const prevJump=quickJump;quickJump=function(el){if(!el)return;const c=el.closest('.choice46'),id=c?.dataset.choice46;let k=el.closest('#quickEditor,#lutPanel47')||['look','strength','lut'].includes(id)?'color':el.closest('#flowBatch')||['photo-manage'].includes(id)?'organize':el.closest('#flowOutput,#flowFilm')?'output':el.closest('#flowProject,#flowMaintenance')?'project':el.closest('#flowEdit,#filmPriority46')?'appearance':null;if(k)go(k,false);prevJump(el);};
 // Opening or cancelling the file picker must not switch the active editor.
 // Only close competing single-photo choices when the user explicitly opens another; inputs retain focus.
 scroll.addEventListener('click',e=>{const summary=e.target.closest('.choice46>summary');if(!summary||summary.parentElement.open||!compactUI104())return;for(const d of $$('.currentPhotoSlot .choice46[open]'))if(d!==summary.parentElement)d.open=false;});

$('#dockEdit').onclick=()=>go('appearance');$('#uExport').onclick=$('#dockExport').onclick=()=>go('output');
 // V48: a single import entry; preserve the same multiple file input and its change handler.
 const input=$('#batchInput'),importLabel=input.closest('label'),batchBox=importLabel.closest('section.box');
 input.hidden=true;input.style.display='none';head.append(input);importLabel.remove();
 batchBox.querySelector('.itemHead strong').textContent='批次管理';const batchFold=batchBox.querySelector('details.foldGroup');if(batchFold)batchFold.open=false;
 $('#uBatch').onclick=()=>quickJump(batchBox);
 go('appearance');
}

initWorkflow47();
