const BORDER_COLORS={
 white:{name:'纯白',fill:'#fefdfa',text:'#343638',muted:'#746f6a',accent:'#806b57',line:'#c8c4bd',dark:false},
 cream:{name:'奶油白',fill:'#f7f0e3',text:'#3d3730',muted:'#7a6e62',accent:'#876846',line:'#c9bba8',dark:false},
 ivory:{name:'米黄色',fill:'#eddfc2',text:'#413729',muted:'#796753',accent:'#79563b',line:'#c3ad86',dark:false},
 warm:{name:'复古暖白',fill:'#e4d3b9',text:'#40332d',muted:'#796157',accent:'#845b43',line:'#bea68b',dark:false},
 black:{name:'哑光黑',fill:'#202126',text:'#f3ede7',muted:'#b9b4b1',accent:'#d4a984',line:'#777579',dark:true}
};
const FONT_STYLES={
 auto:{name:'跟随版式（默认）'},
 mono:{name:'等宽打字机'},
 sans:{name:'现代无衬线'},
 serif:{name:'经典衬线'},
 hand:{name:'统一手写体 / 楷书'},
 notoSans:{name:'思源黑体（本机优先）'},
 notoSerif:{name:'思源宋体（本机优先）'},
 plexMono:{name:'复古等宽（本机优先）'},
 maShan:{name:'马善政楷书 / 本机楷体'},
 xiaoWei:{name:'小薇体 / 本机宋体'},
 humanist:{name:'人文无衬线'},rounded:{name:'圆润手账'},condensed:{name:'窄体海报'},slab:{name:'厚衬线标签'},elegant:{name:'高反差衬线'},fangsong:{name:'仿宋书信'},brush:{name:'毛笔行书'},script:{name:'英文连笔'},display:{name:'粗体海报'}
};
const FONT_FAMILIES={
 mono:'"Courier New","Consolas","Noto Sans Mono","PingFang SC",monospace',
 sans:'Arial,"PingFang SC","Microsoft YaHei",sans-serif',
 serif:'Georgia,"Songti SC","Noto Serif CJK SC","SimSun",serif',
 hand:'"Ma Shan Zheng","Kaiti SC","STKaiti","KaiTi","Kaiti TC",serif',
 notoSans:'"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif',
 notoSerif:'"Noto Serif SC","Songti SC","SimSun",serif',
 plexMono:'"IBM Plex Mono","Noto Sans SC","PingFang SC",monospace',
 maShan:'"Ma Shan Zheng","Kaiti SC","STKaiti","KaiTi","Kaiti TC",serif',
 xiaoWei:'"ZCOOL XiaoWei","Songti SC","SimSun",serif',
 humanist:'"Gill Sans","Trebuchet MS","Segoe UI","PingFang SC",sans-serif',
 rounded:'"Arial Rounded MT Bold","Hiragino Maru Gothic ProN","YouYuan","PingFang SC",sans-serif',
 condensed:'"Arial Narrow","Roboto Condensed","DIN Alternate","Franklin Gothic Medium","PingFang SC",sans-serif',
 slab:'"Rockwell","Roboto Slab","American Typewriter","Songti SC",serif',
 elegant:'"Bodoni 72",Didot,"Bodoni MT","Songti SC",serif',
 fangsong:'"FangSong","STFangsong","FangSong SC","Songti SC",serif',
 brush:'"Xingkai SC","STXingkai","LiSu","STKaiti","KaiTi",serif',
 script:'"Snell Roundhand","Segoe Script","Brush Script MT","Apple Chancery","KaiTi",cursive',
 display:'Impact,"Arial Black","DIN Condensed","Microsoft YaHei",sans-serif'
};
// V91-L: device fonts and user-selected local font files only.
const localFontKeys86=['notoSans','notoSerif','plexMono','maShan','xiaoWei','humanist','rounded','condensed','slab','elegant','fangsong','brush','script','display'];
const FONT_ORDER104=['auto','mono','sans','serif','hand','humanist','rounded','condensed','slab','elegant','fangsong','brush','script','display','notoSans','notoSerif','plexMono','maShan','xiaoWei'];
const handwriting104=k=>['hand','maShan','brush','script','xiaoWei','fangsong'].includes(k);
const fontSignatures104=new Map();
function fontSignature104(key){if(key==='auto')return 'auto';const family=FONT_FAMILIES[key];if(!family)return key;if(fontSignatures104.has(key))return fontSignatures104.get(key);try{const c=document.createElement('canvas');c.width=512;c.height=100;const g=c.getContext('2d',{willReadFrequently:true});if(!g)return family;g.fillStyle='#000';g.font=(handwriting104(key)?400:600)+' 23px '+family;g.textBaseline='top';g.fillText('山间日记 旅行 复古 2026.12.08',3,2);g.fillText('AaGg Rr 0123456789 MEMORY',3,42);const a=g.getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=3;i<a.length;i+=4){h=Math.imul(h^a[i],16777619);}const sig=(h>>>0).toString(16);fontSignatures104.set(key,sig);c.width=c.height=1;return sig;}catch(e){return family;}}
function fontEntries104(current='auto'){const seen=new Set(),out=[];for(const k of FONT_ORDER104){const sig=fontSignature104(k);if(!seen.has(sig)||k===current){out.push([k,FONT_STYLES[k]]);seen.add(sig);}}return out;}
function compactEditing104(layout,width,height,keyboard=false){return keyboard||layout==='stack'||height<530||width<760;}
function compactUI104(){const r=$('.container'),w=r?.clientWidth||window.innerWidth,h=window.visualViewport?.height||window.innerHeight;return compactEditing104(r?.dataset.layout91||chooseLayout91(w,h),w,h,r?.dataset.keyboard91==='true');}
function closeChoice104(key,compact){return compact&&!['frame','font','look','caption','crop','orientation','strength','lut','stamp'].includes(key);}
function initialGroups104(keys,compact){return compact?keys.slice(0,1):keys.slice();}
const localFontBase86={...FONT_FAMILIES},localFonts86=new Map();
let localFontRestore86=null,localFontBusy86=false,localFontDb86=null,localFontStatus86='';
function fontDb86(){if(!localFontDb86)localFontDb86=new Promise((resolve,reject)=>{const q=indexedDB.open('IFS_OFFLINE_TEST_Fonts',1);q.onupgradeneeded=()=>q.result.createObjectStore('fonts',{keyPath:'key'});q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('字体数据库被占用'));});return localFontDb86;}
async function fontRead86(){const db=await fontDb86();return new Promise((resolve,reject)=>{const q=db.transaction('fonts','readonly').objectStore('fonts').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function fontWrite86(key,record){const db=await fontDb86();return new Promise((resolve,reject)=>{const tx=db.transaction('fonts','readwrite');if(record)tx.objectStore('fonts').put(record);else tx.objectStore('fonts').delete(key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('字体保存中断'));});}
function applyFontStack86(key,family){fontSignatures104.clear();FONT_FAMILIES[key]=family?'"'+family+'",'+localFontBase86[key]:localFontBase86[key];if(key==='maShan'){FONT_FAMILIES.hand=family?'"'+family+'",'+localFontBase86.hand:localFontBase86.hand;fonts.hand=FONT_FAMILIES.hand;}}
async function localFontFace86(record){if(!localFontKeys86.includes(record.key)||!(record.buffer instanceof ArrayBuffer)||record.buffer.byteLength>24*1024*1024)throw Error('无效字体文件');const family='IFSLocal86_'+record.key;const face=new FontFace(family,record.buffer);await face.load();return {face,family,name:String(record.name||'本地字体').slice(0,120)};}
function installFont86(key,value){const old=localFonts86.get(key);if(old)document.fonts.delete(old.face);if(value){document.fonts.add(value.face);localFonts86.set(key,value);applyFontStack86(key,value.family);}else{localFonts86.delete(key);applyFontStack86(key,null);}}
function redrawFonts86(){if(!archiveBusy()){const batch=$('#batchFontStyle');if(batch){const key=batch.value||'auto';batch.replaceChildren(...fontEntries104(key).map(([k,v])=>new Option(v.name,k)));batch.value=key;}buildSlots();draw();for(const p of document.querySelectorAll('.stampFlow83'))p.dispatchEvent(new Event('stampfontrefresh71'));}}
function fontTasks72(key,text){return localFontRestore86?[localFontRestore86]:[];}
function restoreFonts86(){localFontRestore86=(async()=>{try{const list=await fontRead86();let skipped=0;for(const record of list){try{installFont86(record.key,await localFontFace86(record));}catch{skipped++;}}localFontStatus86=skipped?'部分本地字体无法恢复，已改用系统字体。':'本机字体已就绪。';}catch{localFontStatus86='无法读取本地字体库，仍可使用系统字体。';}})();localFontRestore86.then(()=>{localFontRestore86=null;redrawFonts86();refreshLocalFontUI86();});}
function refreshLocalFontUI86(){const p=$('#localFontState86'),sel=$('#localFontKey86');if(p&&sel){const f=localFonts86.get(sel.value);p.textContent=(f?'当前：'+f.name:'当前：设备已安装字体或系统回退字体')+'。'+localFontStatus86;}}
function initLocalFonts86(){
 const panel=$('#releaseSources85');if(!panel)return;
 const h=document.createElement('h3');h.textContent='本地字体（可选）';const p=document.createElement('p');p.textContent='不下载网络字体。可导入拥有合法使用权限的 TTF / OTF / WOFF2 文件，保存于测试版独立本机字体库。原项目字体选项保留；未导入时使用设备字体。';
 const sel=document.createElement('select');sel.id='localFontKey86';sel.className='select';sel.setAttribute('aria-label','本地字体对应样式');for(const k of localFontKeys86)sel.add(new Option(FONT_STYLES[k].name,k));
 const file=document.createElement('input');file.type='file';file.accept='.ttf,.otf,.woff,.woff2';file.setAttribute('aria-label','选择本地字体文件');
 const status=document.createElement('p');status.id='localFontState86';status.setAttribute('role','status');
 const remove=document.createElement('button');remove.type='button';remove.className='minor';remove.textContent='移除该样式的导入字体';sel.onchange=refreshLocalFontUI86;
 file.onchange=async()=>{const f=file.files?.[0],key=sel.value;file.value='';if(!f||localFontBusy86||archiveBusy())return;localFontBusy86=true;file.disabled=sel.disabled=remove.disabled=true;try{if(localFontRestore86)await localFontRestore86;if(!/\.(ttf|otf|woff2?)$/i.test(f.name)||f.size>24*1024*1024)throw Error('仅支持 24 MB 以内的字体文件');const record={key,name:f.name,buffer:await f.arrayBuffer()},value=await localFontFace86(record);await fontWrite86(key,record);installFont86(key,value);localFontStatus86='本地字体已导入并保存。';redrawFonts86();}catch(e){localFontStatus86='导入失败：'+e.message;}finally{localFontBusy86=false;file.disabled=sel.disabled=remove.disabled=false;refreshLocalFontUI86();}};
 remove.onclick=async()=>{if(localFontBusy86||archiveBusy())return;const key=sel.value;if(!localFonts86.has(key))return;localFontBusy86=true;file.disabled=sel.disabled=remove.disabled=true;try{await fontWrite86(key,null);installFont86(key,null);localFontStatus86='已恢复系统字体。';redrawFonts86();}catch(e){localFontStatus86='移除失败：'+e.message;}finally{localFontBusy86=false;file.disabled=sel.disabled=remove.disabled=false;refreshLocalFontUI86();}};
 panel.append(h,p,sel,file,remove,status);restoreFonts86();refreshLocalFontUI86();
}
function fontText72(r){const v=TRAVEL_STAMPS64[r?.numberReplacement],cfg=cleanStamp66(r?.stamp66);return [r?.date,printableCaption(r),r?.digitalTitle,r?.digitalSubtitle,v?.name,cfg.title,cfg.subtitle,styleHeaderText(r,r?.frameStyle),'0123456789.- /·'].filter(Boolean).join(' ');}
async function prepareFonts72(list){if(localFontRestore86)await localFontRestore86;if(localFontBusy86)throw Error('本地字体正在更新，请稍后再导出。');}

const NUMBER_REPLACEMENTS={none:{name:'不使用印戳',text:''}};
const TRAVEL_STAMPS64={"cn_wall":{"name":"长城","text":"长城","group":"华北与东北","en":"GREAT WALL","path":"M1 15L5 9 10 11 14 5 19 8 23 2 M3 10V6H5V4H7V6H9V10 M12 6V3H14V1H16V3H18V7 M19 7V4H21V2H23V6"},"cn_palace":{"name":"北京故宫","text":"北京故宫","group":"华北与东北","en":"FORBIDDEN CITY","path":"M1 6L5 5 12 1 19 5 23 6H1 M4 7V10H20V7 M1 11L5 10H19L23 11H1 M4 12V15H20V12 M9 15V12H15V15"},"cn_temple":{"name":"北京天坛","text":"北京天坛","group":"华北与东北","en":"TEMPLE OF HEAVEN","path":"M1 14H23 M4 12H20 M6 11V9H18V11 M3 9L12 5 21 9H3 M7 5L12 2 17 5H7 M12 2V0 M9 11V14 M15 11V14"},"cn_summer":{"name":"北京颐和园","text":"北京颐和园","group":"华北与东北","en":"SUMMER PALACE","path":"M2 14H22 M4 12H20 M6 12V7H18V12 M4 7L12 4 20 7H4 M8 4L12 1 16 4H8 M12 7V12 M1 15Q4 13 7 15T13 15T19 15T23 15"},"cn_pingyao":{"name":"山西平遥古城","text":"山西平遥古城","group":"华北与东北","en":"PINGYAO","path":"M1 15V8H4V6H7V8H17V6H20V8H23V15H1 M8 8V5H16V8 M6 5L12 1 18 5H6 M10 15V11Q12 8 14 11V15"},"cn_ice":{"name":"哈尔滨冰雪大世界","text":"哈尔滨冰雪大世界","group":"华北与东北","en":"HARBIN ICE","path":"M2 15V8L5 3 8 8V15 M8 15V5L12 0 16 5V15 M16 15V8L19 3 22 8V15 M2 15H22 M12 5V10 M9.5 6.5L14.5 8.5 M14.5 6.5L9.5 8.5"},"cn_changbai":{"name":"长白山天池","text":"长白山天池","group":"华北与东北","en":"CHANGBAI","path":"M1 12L5 4 8 8 12 2 17 8 20 4 23 12 M1 12Q6 8 12 12T23 12 M3 15Q7 12 11 15T21 15"},"cn_shanghai":{"name":"上海外滩","text":"上海外滩","group":"华东","en":"THE BUND","path":"M1 15V8H5V15 M6 15V5H9V15 M12 15V1 M10 7Q12 4 14 7Q12 10 10 7 M11 12Q12 10 13 12 M17 15V6L19 4 21 6V15 M1 15H23"},"cn_westlake":{"name":"杭州西湖","text":"杭州西湖","group":"华东","en":"WEST LAKE","path":"M1 12Q4 9 7 12T13 12T19 12T23 12 M2 15Q5 13 8 15T14 15T20 15 M8 10V8H16V10 M6 8L12 5 18 8H6 M9 5L12 2 15 5H9"},"cn_suzhou":{"name":"苏州园林","text":"苏州园林","group":"华东","en":"SUZHOU GARDEN","path":"M1 15V6H23V15 M1 6Q5 5 7 2Q12 5 17 2Q19 5 23 6 M7 15V12A5 5 0 0 1 17 12V15 M3 9H5V12H3Z M19 9H21V12H19Z"},"cn_huangshan":{"name":"安徽黄山","text":"安徽黄山","group":"华东","en":"HUANGSHAN","path":"M1 14L5 7 8 10 13 2 18 9 20 6 23 14 M3 14Q8 12 12 14T22 14 M15 9L19 5 M19 5V1 M19 3L16 2 M19 4L22 2"},"cn_nanjing":{"name":"南京夫子庙","text":"南京夫子庙","group":"华东","en":"NANJING","path":"M1 15H23 M3 15V9H21V15 M1 9L5 8 12 4 19 8 23 9H1 M8 8V5 M16 8V5 M6 5L12 1 18 5H6 M7 15V11H10V15 M14 15V11H17V15"},"cn_gulangyu":{"name":"厦门鼓浪屿","text":"厦门鼓浪屿","group":"福建与华南","en":"GULANGYU","path":"M1 15Q5 12 9 15T17 15T23 15 M3 12V7H17V12 M1 7L10 3 19 7H1 M6 7V12 M10 7V12 M14 7V12 M20 11L22 2 M22 2L18 3 M22 2L23 5"},"cn_tulou":{"name":"福建土楼","text":"福建土楼","group":"福建与华南","en":"FUJIAN TULOU","path":"M1 6Q12 -1 23 6V12Q12 19 1 12Z M1 6Q12 13 23 6 M5 6Q12 2 19 6Q12 10 5 6Z M6 9V13 M10 10V14 M14 10V14 M18 9V13"},"cn_wuyi":{"name":"武夷山","text":"武夷山","group":"福建与华南","en":"WUYISHAN","path":"M1 12L4 4 7 8 10 2 14 10 18 5 23 12 M1 15Q7 11 13 15T23 14 M8 13L12 11 16 13 M8 13H16"},"cn_taimu":{"name":"太姥山","text":"太姥山","group":"福建与华南","en":"TAIMU MOUNTAIN","path":"M1 14L5 6 7 9 10 2 13 6 15 3 19 10 22 7 23 14 M4 14H21 M10 2L11 10 M15 3L16 10"},"cn_guangzhou":{"name":"广州塔","text":"广州塔","group":"福建与华南","en":"CANTON TOWER","path":"M9 15L11 9 10 5 7 2H17L14 5 13 9 15 15 M8 15H16 M12 0V2 M9 4L14 6 11 9 14 12 10 14 M15 4L10 6 13 9 10 12 14 14"},"cn_guilin":{"name":"桂林漓江","text":"桂林漓江","group":"福建与华南","en":"LI RIVER","path":"M1 11L4 6Q6 1 8 6L10 11 M9 11L13 3Q15 1 17 6L19 11 M18 11L21 6 23 11 M1 14Q5 12 9 14T17 14T23 14 M11 11H16L14 9Z"},"cn_sanya":{"name":"三亚海岸","text":"三亚海岸","group":"福建与华南","en":"SANYA","path":"M1 14Q5 12 9 14T17 14T23 14 M6 12Q11 6 12 2 M12 2Q7 0 4 5 M12 2Q14 0 19 4 M12 2Q15 3 17 7 M12 2Q9 4 8 7 M19 1A2 2 0 1 1 19 5A2 2 0 1 1 19 1"},"cn_hk":{"name":"香港维多利亚港","text":"香港维多利亚港","group":"福建与华南","en":"VICTORIA HARBOUR","path":"M1 11V6H4V11 M5 11V3H8V11 M9 11V1L13 3V11 M14 11V6H17V11 M18 11V4H21V11 M1 11H23 M1 14Q4 12 7 14T13 14T19 14T23 14"},"cn_macau":{"name":"澳门大三巴","text":"澳门大三巴","group":"福建与华南","en":"RUINS OF ST PAUL","path":"M3 15V7H21V15H3 M5 7V4H19V7 M8 4L12 1 16 4H8 M7 15V11H10V15 M14 15V11H17V15 M10 8H14V10H10Z M12 1V0"},"cn_xian":{"name":"西安大雁塔","text":"西安大雁塔","group":"华中与西北","en":"GIANT WILD GOOSE PAGODA","path":"M2 15H22 M5 15V12H19V15 M4 12H20 M6 12V9H18V12 M5 9H19 M7 9V6H17V9 M6 6H18 M8 6V3H16V6 M7 3L12 0 17 3H7"},"cn_terracotta":{"name":"西安兵马俑","text":"西安兵马俑","group":"华中与西北","en":"TERRACOTTA","path":"M9 2Q12 0 15 2V5Q15 8 12 8T9 5Z M8 2H16 M9 8L5 11 4 15H20L19 11 15 8 M8 10L16 15 M16 10L8 15 M12 9V15"},"cn_wuhan":{"name":"武汉黄鹤楼","text":"武汉黄鹤楼","group":"华中与西北","en":"YELLOW CRANE TOWER","path":"M3 15H21 M5 15V12H19V15 M2 12L6 10H18L22 12H2 M8 10V7H16V10 M5 7L12 4 19 7H5 M9 4L12 1 15 4H9"},"cn_zhangjiajie":{"name":"张家界","text":"张家界","group":"华中与西北","en":"ZHANGJIAJIE","path":"M1 15L3 8 5 5 7 6 8 15 M8 15L10 4 12 1 14 3 15 15 M15 15L17 8 19 5 21 7 23 15 M1 15H23"},"cn_changsha":{"name":"长沙橘子洲","text":"长沙橘子洲","group":"华中与西北","en":"ORANGE ISLE","path":"M1 14Q5 11 9 14T17 14T23 14 M4 11L8 9 14 9 20 11 M9 9V5Q9 1 13 1Q17 1 17 5L15 6 16 8 12 9 M8 3Q12 0 17 3"},"cn_dunhuang":{"name":"敦煌莫高窟","text":"敦煌莫高窟","group":"华中与西北","en":"MOGAO GROTTOES","path":"M1 15L1 3 6 1 12 3 18 1 23 3V15H1 M4 15V10Q7 5 10 10V15 M14 15V10Q17 5 20 10V15 M11 7H13V11H11Z"},"cn_desert":{"name":"鸣沙山月牙泉","text":"鸣沙山月牙泉","group":"华中与西北","en":"CRESCENT LAKE","path":"M1 13Q5 2 12 9Q18 1 23 13 M4 13Q9 10 16 13Q12 16 4 13 M16 3A2.5 2.5 0 1 1 19 6"},"cn_qinghai":{"name":"青海湖","text":"青海湖","group":"华中与西北","en":"QINGHAI LAKE","path":"M1 8L5 4 9 7 14 2 19 7 23 4 M1 11Q4 9 7 11T13 11T19 11T23 11 M1 15Q4 13 7 15T13 15T19 15T23 15"},"cn_kanas":{"name":"新疆喀纳斯","text":"新疆喀纳斯","group":"华中与西北","en":"KANAS","path":"M1 8L6 3 10 7 15 1 23 8 M1 14Q5 11 10 13T23 12 M3 8L1 11H5L3 7 M20 7L17 12H23L20 7"},"cn_chengdu":{"name":"成都熊猫","text":"成都熊猫","group":"西南","en":"CHENGDU PANDA","path":"M3 5A3 3 0 1 1 8 3 M16 3A3 3 0 1 1 21 5 M4 8Q4 2 12 3Q20 2 20 8Q20 15 12 15Q4 15 4 8Z M7 8A2 2 0 1 0 10 9 M17 8A2 2 0 1 1 14 9 M11 11H13L12 12Z"},"cn_jiuzhai":{"name":"九寨沟","text":"九寨沟","group":"西南","en":"JIUZHAIGOU","path":"M1 8L5 3 9 7 13 1 18 7 23 3 M2 9H22 M4 10V13 M8 10V12 M12 10V14 M16 10V12 M20 10V13 M1 15Q6 13 12 15T23 15"},"cn_leshan":{"name":"乐山大佛","text":"乐山大佛","group":"西南","en":"LESHAN BUDDHA","path":"M1 15L1 4 5 1 8 3 M16 3L19 1 23 4V15 M8 5Q8 1 12 1T16 5V8Q16 11 12 11T8 8Z M6 15V13L10 11 M18 15V13L14 11 M10 6H11 M13 6H14 M11 9H13"},"cn_chongqing":{"name":"重庆洪崖洞","text":"重庆洪崖洞","group":"西南","en":"HONGYA CAVE","path":"M1 15H23 M2 15V10H22V15 M1 10L5 7H19L23 10H1 M5 7V4H19V7 M3 4L12 1 21 4H3 M7 11V14 M12 11V14 M17 11V14 M9 4V7 M15 4V7"},"cn_dali":{"name":"大理洱海","text":"大理洱海","group":"西南","en":"ERHAI LAKE","path":"M1 10L5 4 9 7 15 2 23 10 M1 13Q5 11 9 13T17 13T23 13 M1 15H23 M9 10V6 M12 10V3 M15 10V6 M8 6H10 M11 3H13 M14 6H16"},"cn_lijiang":{"name":"丽江古城","text":"丽江古城","group":"西南","en":"LIJIANG","path":"M1 15H23 M2 11L7 6 12 11H2 M12 11L17 6 22 11H12 M4 11V15 M10 11V15 M14 11V15 M20 11V15 M7 6L12 1 17 6 M9 15Q12 10 15 15"},"cn_yulong":{"name":"玉龙雪山","text":"玉龙雪山","group":"西南","en":"JADE DRAGON","path":"M1 15L5 9 8 11 14 1 20 10 23 15 M10 7L14 9 17 6 M5 15L10 12 15 15 M19 12L21 15"},"cn_lhasa":{"name":"拉萨布达拉宫","text":"拉萨布达拉宫","group":"西南","en":"POTALA PALACE","path":"M1 15H23 M2 15V9H7V5H17V9H22V15 M7 5L12 1 17 5 M4 11H6 M4 13H6 M9 7H11 M13 7H15 M9 10H11 M13 10H15 M18 11H20 M18 13H20 M10 15V12H14V15"},"cn_everest":{"name":"珠穆朗玛峰","text":"珠穆朗玛峰","group":"西南","en":"EVEREST","path":"M1 15L7 7 10 9 15 1 23 15 M11 7L15 9 18 6 M4 15L9 12 13 15 M18 1H23 M21 1V5"},"geo_pin":{"name":"地点标记","text":"地点标记","group":"地理与旅行","en":"LOCATION","path":"M12 15Q4 9 4 6A8 6 0 0 1 20 6Q20 9 12 15Z M12 3A3 3 0 1 0 12 9A3 3 0 1 0 12 3"},"geo_compass":{"name":"罗盘方向","text":"罗盘方向","group":"地理与旅行","en":"COMPASS","path":"M12 1A7 7 0 1 0 12 15A7 7 0 1 0 12 1 M15 4L13 9 9 12 11 7Z M12 0V2 M12 14V16 M4 8H6 M18 8H20"},"geo_globe":{"name":"经纬地球","text":"经纬地球","group":"地理与旅行","en":"GLOBE","path":"M12 1A7 7 0 1 0 12 15A7 7 0 1 0 12 1 M12 1Q5 8 12 15Q19 8 12 1 M5 8H19 M7 4H17 M7 12H17"},"geo_mountain":{"name":"山野旅行","text":"山野旅行","group":"地理与旅行","en":"MOUNTAIN","path":"M1 15L8 3 12 9 16 1 23 15H1 M5 8L8 10 10 7 M13 6L16 8 19 6"},"geo_sea":{"name":"海滨旅行","text":"海滨旅行","group":"地理与旅行","en":"COAST","path":"M1 11Q4 8 7 11T13 11T19 11T23 11 M1 15Q4 12 7 15T13 15T19 15T23 15 M4 8A5 5 0 0 1 14 8 M9 0V2 M1 4L3 5 M15 4L17 3"},"geo_train":{"name":"铁路旅行","text":"铁路旅行","group":"地理与旅行","en":"RAIL JOURNEY","path":"M5 11V4Q5 1 8 1H16Q19 1 19 4V11Q19 13 16 13H8Q5 13 5 11Z M7 3H17V8H7Z M8 10H9 M15 10H16 M8 13L5 16 M16 13L19 16"},"geo_plane":{"name":"飞行旅程","text":"飞行旅程","group":"地理与旅行","en":"AIR JOURNEY","path":"M11 1H13L14 6 22 10V12L14 10V13L17 15H13L12 14 11 15H7L10 13V10L2 12V10L10 6Z"},"geo_city":{"name":"城市漫步","text":"城市漫步","group":"地理与旅行","en":"CITY WALK","path":"M1 15V8H5V15 M7 15V3H12V15 M14 15V6H18V15 M20 15V1H23V15 M1 15H23 M9 6H10 M9 9H10 M9 12H10"},"geo_post":{"name":"旅行邮戳","text":"旅行邮戳","group":"地理与旅行","en":"TRAVEL POST","path":"M2 4H22V13H2Z M2 4L12 10 22 4 M2 13L8 8 M22 13L16 8 M17 1H23 M19 3H23"}};
Object.assign(TRAVEL_STAMPS64,{"geo_river":{"name":"河流","text":"河流","group":"地理与旅行","subgroup":"地理标识","en":"RIVER","path":"M2 1Q20 3 11 7T22 15 M8 1Q24 4 15 8T24 15 M1 4L5 2 M1 12L6 10"},"geo_lake":{"name":"湖泊","text":"湖泊","group":"地理与旅行","subgroup":"地理标识","en":"LAKE","path":"M1 8L6 2 12 8 18 3 23 8 M1 11Q5 9 9 11T17 11T23 11 M2 15Q6 13 10 15T22 15"},"geo_forest":{"name":"森林","text":"森林","group":"地理与旅行","subgroup":"地理标识","en":"FOREST","path":"M1 12L6 2 11 12H1 M8 12L13 0 18 12H8 M15 12L20 4 24 12H15 M6 12V16 M13 12V16 M20 12V16"},"geo_dunes":{"name":"沙漠","text":"沙漠","group":"地理与旅行","subgroup":"地理标识","en":"DESERT","path":"M1 15Q7 4 14 15 M9 15Q16 1 23 15 M5 2A2 2 0 1 0 5 6A2 2 0 1 0 5 2"},"geo_island":{"name":"岛屿","text":"岛屿","group":"地理与旅行","subgroup":"地理标识","en":"ISLAND","path":"M1 13Q12 7 23 13 M1 15H23 M12 10Q15 4 14 1 M14 1Q9 0 7 4 M14 1Q18 0 21 4 M14 1L19 7"},"geo_sunrise":{"name":"日出","text":"日出","group":"地理与旅行","subgroup":"地理标识","en":"SUNRISE","path":"M1 12H23 M6 12A6 6 0 0 1 18 12 M12 1V4 M3 4L5 6 M21 4L19 6 M1 15H23"},"geo_altitude":{"name":"海拔","text":"海拔","group":"地理与旅行","subgroup":"地理标识","en":"ALTITUDE","path":"M1 15L8 4 13 12 18 2 23 15 M18 2V0 M16 2H20 M2 4V12 M0 6L2 4 4 6"},"geo_distance":{"name":"距离","text":"距离","group":"地理与旅行","subgroup":"地理标识","en":"DISTANCE","path":"M1 4V12 M23 4V12 M1 8H23 M1 8L5 5 M1 8L5 11 M23 8L19 5 M23 8L19 11 M9 6V10 M15 6V10"},"geo_waterfall":{"name":"瀑布","text":"瀑布","group":"地理与旅行","subgroup":"地理标识","en":"WATERFALL","path":"M1 3H20V6H12V13 M8 6V13 M16 6V13 M4 3V10 M1 15Q5 13 9 15T17 15T23 15"},"geo_snow":{"name":"雪地","text":"雪地","group":"地理与旅行","subgroup":"地理标识","en":"SNOW","path":"M12 0V16 M5 4L19 12 M19 4L5 12 M9 2L12 5 15 2 M9 14L12 11 15 14 M4 7L8 6 7 2 M20 9L16 10 17 14"},"geo_rail":{"name":"高铁","text":"高铁","group":"地理与旅行","subgroup":"交通出行","en":"HIGH SPEED RAIL","path":"M1 12V4H15Q21 4 23 11L20 12H1 M4 6H10V9H4Z M13 6H17L20 9H13Z M1 15H23"},"geo_metro":{"name":"地铁","text":"地铁","group":"地理与旅行","subgroup":"交通出行","en":"METRO","path":"M5 12V3Q5 1 8 1H16Q19 1 19 3V12H5 M7 3H17V8H7Z M8 10H9 M15 10H16 M8 12L5 16 M16 12L19 16"},"geo_bus":{"name":"巴士","text":"巴士","group":"地理与旅行","subgroup":"交通出行","en":"BUS","path":"M2 3H20Q23 3 23 6V12H2Z M4 5H9V9H4Z M11 5H17V9H11Z M19 5H21V9H19Z M5 12A2 2 0 1 0 9 12 M16 12A2 2 0 1 0 20 12"},"geo_car":{"name":"自驾","text":"自驾","group":"地理与旅行","subgroup":"交通出行","en":"ROAD TRIP","path":"M2 11V8L6 3H17L22 8V12H2 M6 4L4 8H20L17 4 M5 12A2 2 0 1 0 9 12 M15 12A2 2 0 1 0 19 12"},"geo_bike":{"name":"骑行","text":"骑行","group":"地理与旅行","subgroup":"交通出行","en":"CYCLING","path":"M5 8A4 4 0 1 0 5 16A4 4 0 1 0 5 8 M19 8A4 4 0 1 0 19 16A4 4 0 1 0 19 8 M5 12L10 4 14 12H5 M14 12L17 4 19 12 M8 4H12 M15 2H19"},"geo_ship":{"name":"渡轮","text":"渡轮","group":"地理与旅行","subgroup":"交通出行","en":"FERRY","path":"M1 10H23L19 15H5Z M5 10V5H19V10 M9 5V1H15V5 M8 7H10 M14 7H16 M1 16H23"},"geo_cable":{"name":"缆车","text":"缆车","group":"地理与旅行","subgroup":"交通出行","en":"CABLE CAR","path":"M1 1L23 4 M12 2V6 M5 6H19V14H5Z M7 8H11V11H7Z M13 8H17V11H13Z M8 14V16 M16 14V16"},"geo_luggage":{"name":"行李箱","text":"行李箱","group":"地理与旅行","subgroup":"交通出行","en":"LUGGAGE","path":"M5 4H19V14H5Z M9 4V1H15V4 M8 5V13 M16 5V13 M8 14V16 M16 14V16"},"geo_ticket":{"name":"旅行车票","text":"旅行车票","group":"地理与旅行","subgroup":"交通出行","en":"TICKET","path":"M1 3H23V6Q19 8 23 10V13H1V10Q5 8 1 6Z M16 4V6 M16 7V9 M16 10V12 M7 6H12 M7 10H12"},"geo_road":{"name":"公路旅行","text":"公路旅行","group":"地理与旅行","subgroup":"交通出行","en":"ROAD","path":"M2 16L10 0 M22 16L14 0 M12 1V4 M12 6V10 M12 12V16"},"geo_camp":{"name":"露营","text":"露营","group":"地理与旅行","subgroup":"旅行场景","en":"CAMPING","path":"M1 15L12 1 23 15Z M7 15L12 7 17 15 M12 1L16 0"},"geo_hike":{"name":"徒步","text":"徒步","group":"地理与旅行","subgroup":"旅行场景","en":"HIKING","path":"M13 1A2 2 0 1 0 13 5A2 2 0 1 0 13 1 M11 5L9 10 14 12 16 16 M9 10L5 16 M11 6L16 9H19 M19 7V16 M7 5L9 10"},"geo_coffee":{"name":"咖啡探店","text":"咖啡探店","group":"地理与旅行","subgroup":"旅行场景","en":"COFFEE","path":"M3 6H17V12Q10 16 3 12Z M17 7H20Q23 8 21 11H17 M1 15H22 M7 1Q5 3 8 4 M12 1Q10 3 13 4"},"geo_museum":{"name":"博物馆","text":"博物馆","group":"地理与旅行","subgroup":"旅行场景","en":"MUSEUM","path":"M1 5L12 0 23 5H1 M3 7H21 M5 7V13 M10 7V13 M14 7V13 M19 7V13 M2 14H22 M1 16H23"},"geo_night":{"name":"夜景打卡","text":"夜景打卡","group":"地理与旅行","subgroup":"旅行场景","en":"NIGHT WALK","path":"M4 15V8H8V15 M10 15V5H14V15 M17 15V10H21V15 M1 15H23 M18 1Q14 7 21 6Q16 9 14 5Q13 2 18 1 M4 2V5 M2.5 3.5H5.5"},"geo_camera":{"name":"摄影采风","text":"摄影采风","group":"地理与旅行","subgroup":"旅行场景","en":"PHOTO WALK","path":"M2 5H7L9 2H15L17 5H22V15H2Z M12 6A4 4 0 1 0 12 14A4 4 0 1 0 12 6 M18 7H20"},"geo_hotspring":{"name":"温泉之旅","text":"温泉之旅","group":"地理与旅行","subgroup":"旅行场景","en":"HOT SPRING","path":"M2 10Q2 15 12 15T22 10 M2 10H22 M7 1Q4 4 7 7 M12 1Q9 4 12 7 M17 1Q14 4 17 7"},"geo_weekend":{"name":"周末出逃","text":"周末出逃","group":"地理与旅行","subgroup":"旅行场景","en":"WEEKEND","path":"M3 3H21V15H3Z M3 7H21 M7 1V5 M17 1V5 M8 11L11 13 16 9"},"geo_oldtown":{"name":"古镇漫游","text":"古镇漫游","group":"地理与旅行","subgroup":"旅行场景","en":"OLD TOWN","path":"M1 8L7 3 13 8H1 M3 8V15H11V8 M11 6L17 1 23 6H11 M13 6V15H21V6 M5 15V11H9V15 M16 9H18V12H16Z"},"geo_weather":{"name":"天气记录","text":"天气记录","group":"地理与旅行","subgroup":"记录信息","en":"WEATHER","path":"M2 11Q2 8 6 8Q7 3 12 6Q17 4 18 9Q23 8 23 12H2Z M16 1V3 M20 2L19 4 M4 14L3 16 M10 14L9 16 M16 14L15 16"},"geo_calendar":{"name":"旅行日期","text":"旅行日期","group":"地理与旅行","subgroup":"记录信息","en":"TRAVEL DATE","path":"M3 3H21V15H3Z M3 7H21 M7 1V5 M17 1V5 M7 10H10 M13 10H17 M7 13H10"},"geo_day":{"name":"旅行天数","text":"旅行天数","group":"地理与旅行","subgroup":"记录信息","en":"TRAVEL DAY","path":"M12 1A7 7 0 1 0 12 15A7 7 0 1 0 12 1 M12 4V8L16 10"},"geo_friends":{"name":"旅伴","text":"旅伴","group":"地理与旅行","subgroup":"记录信息","en":"TOGETHER","path":"M7 1A3 3 0 1 0 7 7A3 3 0 1 0 7 1 M17 1A3 3 0 1 0 17 7A3 3 0 1 0 17 1 M1 15V12Q7 7 13 12V15 M11 12Q17 7 23 12V15"},"geo_route":{"name":"旅行路线","text":"旅行路线","group":"地理与旅行","subgroup":"记录信息","en":"FROM TO","path":"M3 3A2 2 0 1 0 3 7A2 2 0 1 0 3 3 M5 5H12Q18 5 18 10H22 M19 7L22 10 19 13"},"geo_notes":{"name":"旅行手记","text":"旅行手记","group":"地理与旅行","subgroup":"记录信息","en":"TRAVEL NOTE","path":"M4 1H20V15H4Z M7 4H17 M7 7H17 M7 10H14 M2 4H6 M2 8H6 M2 12H6"}});
for(const [k,v] of Object.entries(TRAVEL_STAMPS64))if(v.group==='地理与旅行'&&!v.subgroup)v.subgroup=['geo_train','geo_plane'].includes(k)?'交通出行':['geo_city','geo_post'].includes(k)?'旅行场景':'地理标识';
const templatePaths66={place:'geo_pin',coords:'geo_globe',route:'geo_route',memory:'geo_post',weather:'geo_weather'};
for(const [id,name] of Object.entries({place:'自定义地点',coords:'自定义坐标',route:'自定义路线',memory:'自定义旅行纪念',weather:'自定义天气'})){const v=TRAVEL_STAMPS64[templatePaths66[id]];TRAVEL_STAMPS64['custom_'+id]={...v,name,text:name,en:'',group:'自定义文字印戳',subgroup:'',template:id};}
// V67: stable stamp identifiers; consistent display taxonomy and searchable place aliases.
const REGION_GROUPS67={"华北":["wall","palace","temple","summer","pingyao"],"东北":["ice","changbai"],"华东":["shanghai","westlake","suzhou","huangshan","nanjing","gulangyu","tulou","wuyi","taimu"],"华南":["guangzhou","guilin","sanya","hk","macau"],"华中":["wuhan","zhangjiajie","changsha"],"西南":["chengdu","jiuzhai","leshan","chongqing","dali","lijiang","yulong","lhasa","everest"],"西北":["xian","terracotta","dunhuang","desert","qinghai","kanas"]};
const GEO_GROUPS67={"地点与方位":["pin","compass","globe"],"自然风光":["mountain","sea","river","lake","forest","dunes","island","sunrise","waterfall","snow"],"交通出行":["train","plane","rail","metro","bus","car","bike","ship","cable","luggage","ticket","road"],"旅行生活":["city","camp","hike","coffee","museum","night","camera","hotspring","weekend","oldtown"],"行程记录":["altitude","distance","post","weather","calendar","day","friends","route","notes"]};
const PLACE_ALIASES67={"wall":"北京 河北 长城","palace":"北京","temple":"北京","summer":"北京","pingyao":"山西 晋中","ice":"黑龙江 哈尔滨","changbai":"吉林","shanghai":"上海","westlake":"浙江 杭州","suzhou":"江苏 苏州","huangshan":"安徽","nanjing":"江苏 南京","gulangyu":"福建 厦门","tulou":"福建 龙岩 漳州 永定 南靖","wuyi":"福建 南平","taimu":"福建 宁德 福鼎","guangzhou":"广东 广州","guilin":"广西 桂林","sanya":"海南 三亚","hk":"香港","macau":"澳门","wuhan":"湖北 武汉","zhangjiajie":"湖南","changsha":"湖南 长沙","chengdu":"四川 成都","jiuzhai":"四川 阿坝","leshan":"四川 乐山","chongqing":"重庆","dali":"云南 大理","lijiang":"云南 丽江","yulong":"云南 丽江","lhasa":"西藏 拉萨","everest":"西藏 日喀则","xian":"陕西 西安","terracotta":"陕西 西安","dunhuang":"甘肃 酒泉","desert":"甘肃 敦煌","qinghai":"青海","kanas":"新疆 阿勒泰"};
for(const [name,ids] of Object.entries(REGION_GROUPS67))for(const id of ids){const v=TRAVEL_STAMPS64['cn_'+id];v.aliases=[v.group,PLACE_ALIASES67[id]].join(' ');v.group=name;}
for(const [name,ids] of Object.entries(GEO_GROUPS67))for(const id of ids){const v=TRAVEL_STAMPS64['geo_'+id];v.aliases=v.subgroup||'';v.subgroup=name;v.group='通用旅行';}
for(const v of Object.values(TRAVEL_STAMPS64))if(v.template){v.group='自定义';v.subgroup='';v.aliases='自定义文字印戳 '+v.name;v.name=v.name.replace(/^自定义/,'')+'模板';}
const STAMP_SECTIONS67=[
 {name:'通用旅行',match:(k,v)=>k.startsWith('geo_'),groups:Object.keys(GEO_GROUPS67),group:v=>v.subgroup},
 {name:'自定义',match:(k,v)=>k.startsWith('custom_'),groups:[],group:()=>''}
];
// V84: named places are searchable only; keep all old IDs for saved projects.
const LANDMARK_ALIASES84={palace:'故宫 故宫博物院 紫禁城 北京故宫 Forbidden City Palace Museum',wall:'万里长城 八达岭 慕田峪 Great Wall',temple:'天坛 祈年殿 Temple of Heaven',summer:'颐和园 昆明湖 Summer Palace',westlake:'西湖 杭州西湖 West Lake',shanghai:'东方明珠 外滩 上海地标 Oriental Pearl',terracotta:'兵马俑 秦始皇陵 秦兵马俑 Terracotta Army',xian:'大雁塔 西安古城',dunhuang:'莫高窟 敦煌莫高窟 Mogao Caves',lhasa:'布达拉宫 Potala Palace',everest:'珠穆朗玛峰 珠峰 Everest',gulangyu:'鼓浪屿 日光岩 Gulangyu',tulou:'福建土楼 永定土楼 南靖土楼',wuyi:'武夷山 九曲溪 Wuyi Mountain',taimu:'太姥山',chengdu:'成都 大熊猫 熊猫',hk:'香港 维多利亚港 维港 Hong Kong',macau:'澳门 大三巴 大三巴牌坊 Macao Macau'};
function normalizeStampQuery84(value){return String(value??'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');}
function searchStampEntries84(entries,value){
 const q=normalizeStampQuery84(value);if(!q)return [];
 const terms=q.split(' ').filter(Boolean);
 const compact=x=>normalizeStampQuery84(x).replace(/[\s·・\-_.，,、/]+/g,'');
 const ranked=[];
 for(const [key,v] of entries){
  const name=normalizeStampQuery84(v.name),en=normalizeStampQuery84(v.en),extra=key.startsWith('cn_')?LANDMARK_ALIASES84[key.slice(3)]||'':'';
  const index=normalizeStampQuery84([v.name,v.en,v.group,v.subgroup,v.aliases,extra].filter(Boolean).join(' '));
  if(!terms.every(t=>index.includes(t))&&!compact(index).includes(compact(q)))continue;
  const exact=name===q||en===q||compact(name)===compact(q)||compact(en)===compact(q);
  const named=name.includes(q)||en.includes(q)||compact(name).includes(compact(q))||compact(en).includes(compact(q));
  const alias=normalizeStampQuery84(extra).includes(q);
  ranked.push({key,v,score:exact?100:named?80:alias?65:key.startsWith('cn_')?40:20});
 }
 return ranked.sort((a,b)=>b.score-a.score).map(({key,v})=>[key,v]);
}
// V68: template family and icon are independent. Retain every legacy ID for projects.
const MERGED68={geo_rail:'geo_train',geo_road:'geo_car',geo_day:'geo_calendar',geo_post:'geo_notes'};
const FAMILY_NAMES68={geo_train:'铁路出行',geo_plane:'航空出行',geo_car:'自驾公路',geo_calendar:'旅行时间',geo_notes:'旅行纪念',geo_pin:'地点',geo_globe:'坐标',geo_mountain:'山野',geo_sea:'海滨'};
for(const [k,name] of Object.entries(FAMILY_NAMES68)){const v=TRAVEL_STAMPS64[k];v.aliases=[v.aliases,v.name,v.en].join(' ');v.name=name;}
for(const [old,key] of Object.entries(MERGED68)){const v=TRAVEL_STAMPS64[key],oldV=TRAVEL_STAMPS64[old];v.aliases=[v.aliases,oldV.name,oldV.en].join(' ');}
const EXTRA_ICONS68={
 pin_outline:{name:'定位图钉',path:'M12 15Q4 8 4 5A8 5 0 0 1 20 5Q20 8 12 15Z M12 3A2.5 2.5 0 1 0 12 8A2.5 2.5 0 1 0 12 3'},
 pin_target:{name:'定位十字',path:'M12 2A6 6 0 1 0 12 14A6 6 0 1 0 12 2 M12 0V5 M12 11V16 M4 8H9 M15 8H20 M12 6A2 2 0 1 0 12 10A2 2 0 1 0 12 6'},
 mountain_peak:{name:'雪峰',path:'M1 15L12 1 23 15H1 M7 7L12 10 16 6'},
 coast_wave:{name:'海浪',path:'M1 12Q5 2 12 7Q16 10 21 4Q24 10 20 12 M1 15Q5 12 9 15T17 15T23 15'},
 plane_side:{name:'客机侧影',path:'M1 9L5 8 10 8 8 2H11L16 8H21Q24 9 21 11H15L11 15H8L10 11H5L1 9Z'},
 road_curve:{name:'蜿蜒道路',path:'M1 16Q2 9 10 8T14 0 M9 16Q10 12 16 10T22 0 M5 15L7 13 M11 10L14 9 M17 6L19 3'},
 date_clock:{name:'时钟',path:'M12 1A7 7 0 1 0 12 15A7 7 0 1 0 12 1 M12 3V8L17 10'}
};
const EXTRA_FOR68={geo_pin:['pin_outline','pin_target'],geo_mountain:['mountain_peak'],geo_sea:['coast_wave'],geo_plane:['plane_side'],geo_car:['road_curve'],geo_calendar:['date_clock']};
function family68(k){return MERGED68[k]||k;}
function fixed68(v){return !!v&&Object.entries(TRAVEL_STAMPS64).some(([k,x])=>k.startsWith('cn_')&&x===v);}
function iconOptions68(key){
 const k=family68(key),v=TRAVEL_STAMPS64[k];if(!v)return [];
 const own=[[k,v],...Object.entries(MERGED68).filter(([,p])=>p===k).map(([id])=>[id,TRAVEL_STAMPS64[id]]),...(EXTRA_FOR68[k]||[]).map(id=>[id,EXTRA_ICONS68[id]])];
 if(k.startsWith('cn_'))return own;
 const group=v.template?({place:'地点与方位',coords:'地点与方位',route:'行程记录',memory:'行程记录',weather:'行程记录'})[v.template]:v.subgroup;
 for(const [id,a] of Object.entries(TRAVEL_STAMPS64))if(id.startsWith('geo_')&&a.subgroup===group&&!own.some(([x])=>x===id))own.push([id,a]);
 return own;
}
function keyFor68(v){return Object.keys(TRAVEL_STAMPS64).find(k=>TRAVEL_STAMPS64[k]===v)||'';}
function normalizePick68(key,raw){const cfg=cleanStamp66(raw);if(MERGED68[key]&&!cfg.icon)cfg.icon=key;return {key:family68(key),cfg};}
Object.assign(NUMBER_REPLACEMENTS,TRAVEL_STAMPS64);
function cleanStamp66(raw){const v=raw&&typeof raw==='object'?raw:{};const str=(x,n)=>typeof x==='string'?x.replace(/[\r\n\t]/g,' ').slice(0,n):'';return {title:str(v.title,24),subtitle:str(v.subtitle,40),layout:v.layout==='simple'?'simple':'standard',font:Object.hasOwn(FONT_STYLES,v.font)?v.font:'auto',fontSource:v.fontSource==='independent'?'independent':'follow',fontScale:Math.max(.8,Math.min(1.25,Number(v.fontScale)||1)),fontWeight:[400,500,600,700].includes(Number(v.fontWeight))?Number(v.fontWeight):600,icon:str(v.icon,64)};}
function stampValue66(v,raw,frame=false,rec=null,style=null){const x=cleanStamp66(raw),key=keyFor68(v),icons=iconOptions68(key),icon=icons.find(([id])=>id===x.icon)?.[1]||v,fixed=fixed68(v);return {...v,path:icon.path,title:fixed?v.name:(x.title.trim()||(frame?'':v.name)),subtitle:x.subtitle.trim()||(!frame?v.en||'':''),layout:x.layout,font:resolveStampFont71(x,rec,style,frame),fontScale:x.fontScale,fontWeight:frame?(handwriting104(resolveStampFont71(x,rec,style,frame))?400:600):x.fontWeight};}
let batchStamp66=cleanStamp66(null);
let pendingStamp66=cleanStamp66(null);
function stampOptions64(selected){
 const groups=new Map();for(const [key,v] of Object.entries(NUMBER_REPLACEMENTS)){const group=v.subgroup||v.group||'不使用印戳';if(!groups.has(group))groups.set(group,[]);groups.get(group).push('<option value="'+key+'"'+(key===selected?' selected':'')+'>'+safe(v.name)+'</option>');}
 return [...groups].map(([g,opts])=>'<optgroup label="'+safe(g)+'">'+opts.join('')+'</optgroup>').join('');
}
// V66: a compact graphic plus name, optionally a second text line.
// V69: only user-entered text on generic frame stamps; named landmarks stay intact.
// V70: intrinsic stamp widths, uniform scaling, gentle ink weight and no default English on frames.
function resolveStampFont71(cfg,rec,style,frame=true){const preset=style||rec?.frameStyle||'classic',preferred=preset==='diary'?'hand':preset==='darkroom'?'serif':'mono';const font=frame?(rec?.fontStyle||'auto'):cfg.font;return Object.hasOwn(FONT_FAMILIES,font)?font:preferred;}
function stampFont70(a){return FONT_FAMILIES[a.font]||FONT_FAMILIES.mono;}
function frameType73(rec,style){const key=resolveStampFont71(cleanStamp66(rec?.stamp66),rec,style,true);const handwritten=handwriting104(key);return {key,family:FONT_FAMILIES[key],mainWeight:handwritten?400:600,subWeight:handwritten?400:500};}
function typeCss73(t,role,px){return (role==='main'?t.mainWeight:t.subWeight)+' '+(Math.round(px*1000)/1000)+'px '+t.family;}
function fitFrameText73(c,text,x,y,limit,px,t,role,ink,align='left'){if(!text||limit<=0||px<=0)return;c.save();c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=ink;c.font=typeCss73(t,role,px);const measured=c.measureText(text).width;if(measured>limit+.001)c.font=typeCss73(t,role,px*limit/measured);c.fillText(text,x,y);c.restore();}

function stampTextSizes71(a,two){return {main:25*a.fontScale,sub:(two?15:21)*a.fontScale,weight:a.fontWeight,subWeight:Math.max(400,a.fontWeight-(two?100:0))};}
function stampMetrics70(c,a){
 const title=a.title,subtitle=a.layout==='standard'?a.subtitle:'',hasText=!!(title||subtitle),two=!!(title&&subtitle),family=stampFont70(a),sizes=stampTextSizes71(a,two);
 if(!hasText)return {title,subtitle,two,hasText,family,W:84,H:76,bottom:74.9};
 c.save();c.font=sizes.weight+' '+sizes.main+'px '+family;const tw=title?c.measureText(title).width:0;
 c.font=sizes.subWeight+' '+sizes.sub+'px '+family;const sw=subtitle?c.measureText(subtitle).width:0;c.restore();
 return {title,subtitle,two,hasText,family,W:Math.max(120,Math.min(248,90+Math.max(tw,sw)+20)),H:76,bottom:74.9};
}
function drawTravelStamp64(c,v,x,y,w,h,color,raw,frame=true,rec=null,style=null){
 if(!v?.path||w<=0||h<=0)return;
 const a=stampValue66(v,raw,frame,rec,style),m=stampMetrics70(c,a),sizes=stampTextSizes71(a,m.two),scale=Math.min(w/m.W,h/m.H);
 if(!(scale>0))return;
 c.save();c.translate(x+w-m.W*scale,y+h-m.H*scale);c.scale(scale,scale);c.strokeStyle=color;c.fillStyle=color;c.lineJoin='round';c.lineCap='round';c.lineWidth=1.8;
 c.strokeRect(2,2,m.W-4,72);
 c.save();c.translate(m.hasText?9:6,13);c.scale(3,3);c.lineWidth=.83;c.stroke(new Path2D(a.path));c.restore();
 if(m.hasText){
  c.lineWidth=1.1;c.beginPath();c.moveTo(87,12);c.lineTo(87,64);c.stroke();
  const tx=(87+m.W)/2,maxw=m.W-99;c.textAlign='center';c.textBaseline='middle';
  if(m.title){c.font=sizes.weight+' '+sizes.main+'px '+m.family;c.fillText(m.title,tx,m.two?25:38,maxw);}
  if(m.subtitle){c.font=sizes.subWeight+' '+sizes.sub+'px '+m.family;c.fillText(m.subtitle,tx,m.two?52:38,maxw);}
 }c.restore();
}
// Calculate a common visual block in physical millimetres for preview and print.
function frameStampLayout70(f,style,hasSub,m){
 const base=f.photoY+f.imgH,A=Math.max(.1,f.h-base),pad=Math.max(3,f.photoX)+(style==='label'?1.4:0),inner=f.w-2*pad;
 const mainSize=(f.w<60?2.25:2.55)*(style==='archive'?.92:style==='cinema'?.85:1),subSize=f.w<60?1.45:1.65;
 const header= ['darkroom','archive','diary'].includes(style)&&A>=10;
 const top=base+(style==='label'?2.6:style==='darkroom'||style==='archive'?2.5:1),bottom=base+A-(style==='label'?2.6:1.15),room=Math.max(.3,bottom-top);
 const gap=Math.max(2.7,mainSize*.9+.85),blockH=hasSub?gap+mainSize*.83:Math.max(4.3,mainSize*1.8);
 const headSize=1.12,headRoom=header?2.25:0,bodyH=Math.min(blockH,Math.max(.3,room-headRoom)),whole=bodyH+headRoom;
 const blockTop=top+Math.max(0,(room-whole)/2)+headRoom,baseline=blockTop+bodyH;
 const maxStampW=Math.min(22,inner*.43),stampH=Math.min(bodyH*m.H/m.bottom,maxStampW*m.H/m.W),stampW=stampH*m.W/m.H;
 const stampX=f.w-pad-stampW,stampY=hasSub?baseline-stampH*m.bottom/m.H:blockTop+(bodyH-stampH)/2;
 return {pad,mainSize,subSize,header,headSize,headerY:blockTop-.65,mainY:hasSub?baseline-Math.min(gap,bodyH*.62):blockTop+bodyH/2+mainSize*.32,subY:baseline,stampX,stampY,stampW,stampH,leftW:Math.max(2,stampX-pad-Math.max(1.8,inner*.045)),right:f.w-pad,baseline,top,bottom,bodyH};
}
// V73: watermark and stamp text use the same output-space typography, without the old stamp canvas scaling.
function frameStampGeometry73(c,f,L,a,t,hasSub,unit){
 const title=a.title,subtitle=a.layout==='standard'?a.subtitle:'',two=!!(title&&subtitle),hasText=!!(title||subtitle);
 const h=L.bodyH*76/74.9,inner=f.w-2*L.pad,maxW=Math.min(22,inner*.43),icon=Math.min(h*.98,5.7),leftInset=.65,rightInset=.75,textGap=.6;
 const mainPx=Math.min(L.mainSize*unit*a.fontScale,h*unit*(two?.43:.56)),subPx=Math.min(L.subSize*unit*a.fontScale,h*unit*.28);
 c.save();c.font=typeCss73(t,'main',mainPx);const tw=title?c.measureText(title).width/unit:0;c.font=typeCss73(t,two?'sub':'main',two?subPx:mainPx);const sw=subtitle?c.measureText(subtitle).width/unit:0;c.restore();
 const w=Math.min(maxW,hasText?icon+leftInset+rightInset+textGap+Math.max(2,tw,sw)+.15:icon+1.3);
 const x=f.w-L.pad-w,y=hasSub?L.subY-h*74.9/76:L.mainY-L.mainSize*.32-h/2;
 return {x,y,w,h,icon:Math.min(icon,w-1.3),title,subtitle,two,hasText,mainPx,subPx,leftW:Math.max(2,x-L.pad-Math.max(1.8,inner*.045)),textGap,leftInset,rightInset};
}
function drawFrameStamp73(c,a,G,t,unit,mainInk,subInk){
 const X=G.x*unit,Y=G.y*unit,W=G.w*unit,H=G.h*unit;
 c.save();c.strokeStyle=subInk;c.lineWidth=.085*unit;c.lineJoin='round';c.lineCap='round';c.strokeRect(X+.09*unit,Y+.09*unit,W-.18*unit,H-.18*unit);
 const iconW=G.icon*unit,iconCenter=G.hasText?X+G.leftInset*unit+iconW/2:X+W/2,k=Math.min(iconW/26,H/24);
 c.save();c.translate(iconCenter-12*k,Y+H/2-8*k);c.scale(k,k);c.lineWidth=.74;c.stroke(new Path2D(a.path));c.restore();
 if(G.hasText){
  const divider=X+(G.leftInset+G.icon)*unit;c.beginPath();c.moveTo(divider,Y+.55*unit);c.lineTo(divider,Y+H-.55*unit);c.stroke();
  const start=divider+G.textGap*unit,end=X+W-G.rightInset*unit,center=(start+end)/2,maxW=end-start;
  const box=(y,h,size,role)=>({x:start/unit,y:(Y+y*H)/unit,w:maxW/unit,h:h*H/unit,size:size/unit,role,align:'center'});
  if(G.two){drawAlignedText103(c,G.title,box(.12,.36,G.mainPx,'main'),unit,t,mainInk);drawAlignedText103(c,G.subtitle,box(.53,.35,G.subPx,'sub'),unit,t,subInk);}
  else drawAlignedText103(c,G.title||G.subtitle,box(.10,.80,G.mainPx,'main'),unit,t,mainInk);
 }c.restore();
}
function renderTravelSticker83(c,v,color='#9a4138',raw){
 const a=stampValue66(v,raw);c.width=480;c.height=300;const p=c.getContext('2d');p.strokeStyle=color;p.fillStyle=color;p.lineJoin='round';p.lineCap='round';p.lineWidth=5;
 p.beginPath();p.roundRect(10,10,460,280,18);p.stroke();p.strokeRect(24,24,432,252);
 p.save();p.translate(120,30);p.scale(10,10);p.lineWidth=.65;p.stroke(new Path2D(a.path));p.restore();
 p.textAlign='center';p.textBaseline='middle';const family=stampFont70(a);p.font=a.fontWeight+' '+(31*a.fontScale)+'px '+family;p.fillText(a.title,240,a.layout==='simple'?235:216,410);if(a.layout!=='simple'&&a.subtitle){p.font=Math.max(400,a.fontWeight-100)+' '+(18*a.fontScale)+'px '+family;p.fillText(a.subtitle,240,253,410);}return c;
}
function travelSticker64(v,color='#9a4138',raw){return renderTravelSticker83(document.createElement('canvas'),v,color,raw).toDataURL('image/png');}
let loadedLuts=[];
let archiveDefault=false, archiveBadgeDefault=false, archiveReplacementDefault='none'; // Session-scoped; never restore old localStorage mode on startup.
let lutRevision=0;
function borderPalette(rec){return BORDER_COLORS[rec?.borderColor]||BORDER_COLORS.white;}
function fontCss(rec,weight,px,preferred='mono',italic=false){
 const mode=FONT_STYLES[rec?.fontStyle]?rec.fontStyle:'auto';
 const key=mode==='auto'?preferred:mode,family=FONT_FAMILIES[key]||FONT_FAMILIES.mono,handwritten=handwriting104(key);
 return `${italic&&!handwritten?'italic ':''}${handwritten?400:weight} ${px}px ${family}`;
}
function swatchColor(k){return BORDER_COLORS[k]?.fill||BORDER_COLORS.white.fill;}

// V17 frame / caption style presets
const FRAME_STYLES={
 classic:{name:'01 经典日期戳',desc:'原始两行拍立得风格'},
 darkroom:{name:'02 复古暗房',desc:'暗房冲印记录感'},
 archive:{name:'03 摄影档案',desc:'档案标签式排版'},
 cinema:{name:'04 电影剧照',desc:'底部黑条与居中文字'},
 diary:{name:'05 手账日记',desc:'柔和纸感与手记标题'},
 minimal:{name:'06 极简标题',desc:'极简居中，信息克制'},
 label:{name:'07 作品标签',desc:'标签框与标题重点'},
 dateonly:{name:'08 纯日期',desc:'仅突出日期与印戳'}
};
function currentFrameStyle(rec){return FRAME_STYLES[rec?.frameStyle]||FRAME_STYLES.classic;}

// V15 photographic looks: locally rendered approximations (not profiles of licensed film stocks).
