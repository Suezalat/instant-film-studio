// Keep the old IDs and icon families intact for saved edits. Paths use the same
// 24 x 16 coordinate system as the original frame stamps.
const lifeStamps = [
 ['meal','美食','DINING','早餐 午餐 晚餐 夜宵 聚餐 餐厅 吃饭 早午餐 探店','M2 4H22Q21 12 15 13H9Q3 12 2 4Z M8 15H16 M9 1L8 2 M13 1L12 2 M17 1L16 2'],
 ['love','恋爱','LOVE','约会 情侣 纪念日 爱心 婚礼 结婚 七夕','M12 15C9 13 2 9 2 5C2 0 9 0 12 5C15 0 22 0 22 5C22 9 15 13 12 15Z'],
 ['family','家人','FAMILY','家庭 全家福 宝宝 亲子 孩子 团圆 回家','M1 8L12 1L23 8 M4 6V15H20V6 M12 13C5 9 10 6 12 9C14 6 19 9 12 13Z'],
 ['cake','生日','BIRTHDAY','蛋糕 纪念日 庆祝 周岁 生日快乐 派对','M4 7H20V15H4Z M4 10Q6 13 8 10Q10 13 12 10Q14 13 16 10Q18 13 20 10 M8 7V4 M12 7V4 M16 7V4 M8 2V1 M12 2V1 M16 2V1'],
 ['pet','萌宠','PAWS','宠物 猫 狗 猫咪 小狗 毛孩子','M6 12Q12 1 18 12Q19 16 15 15Q12 14 9 15Q5 16 6 12Z M3 5a2 2.5 0 1 0 .1 0 M9 1a2 2.5 0 1 0 .1 0 M15 1a2 2.5 0 1 0 .1 0 M21 5a2 2.5 0 1 0 .1 0'],
 ['sunset','落日','SUNSET','夕阳 日落 晚霞 黄昏 傍晚 海边','M1 10H23 M6 10A6 6 0 0 1 18 10 M12 1V2 M4 3L6 5 M20 3L18 5 M5 13H19 M9 15H15'],
 ['celebrate','庆祝','CHEERS','聚会 毕业 节日 跨年 派对 新年 婚礼 纪念日','M12 1L13.8 6.2H19L14.8 9.5L16.3 15L12 11.8L7.7 15L9.2 9.5L5 6.2H10.2Z M2 2L4 4 M22 2L20 4 M1 11L4 10 M23 11L20 10']
];
for (const [id,name,en,aliases,path] of lifeStamps) {
 TRAVEL_STAMPS64['geo_'+id]={name,text:name,en,aliases,path,group:'生活与旅行',subgroup:'日常与纪念'};
}
for (const [id,label,words] of [
 ['camera','日常随拍','拍照 自拍 人像 摄影 记录 随手拍'],['friends','好友合影','朋友 合照 聚会 相聚 闺蜜 聚餐 双人自拍'],
 ['coffee','咖啡','下午茶 奶茶 饮品 甜点 甜品 探店'],['night','夜景','夜晚 夜市 夜游 灯光'],
 ['sunrise','日出','清晨 早晨 朝霞 晨光'],['city','城市漫步','街拍 散步 逛街 citywalk']
]) {
 const v=TRAVEL_STAMPS64['geo_'+id];
 v.aliases=[v.aliases,v.name,words].join(' ');
 v.name=label;
}
const sceneGroups={
 '日常与纪念':['camera','meal','coffee','friends','family','love','cake','pet','celebrate'],
 '出游与街拍':['city','weekend','oldtown','hike','camp','museum','hotspring'],
 '光影与风景':['sunset','night',...GEO_GROUPS67['自然风光']],
 '交通出行':GEO_GROUPS67['交通出行'],
 '行程记录':GEO_GROUPS67['行程记录'].filter(id=>id!=='friends'),
 '地点与方位':GEO_GROUPS67['地点与方位']
};
const sceneGroupFor=new Map(Object.entries(sceneGroups).flatMap(([group,ids])=>ids.map(id=>['geo_'+id,group])));
for(const [key,label] of sceneGroupFor)TRAVEL_STAMPS64[key].aliases+=' '+label;
// Camera-local wall clock only. No import time, device clock, location or pixel analysis.
function sceneOrder(takenAt){
 const parts=/^(\d{4})[:.-](\d{2})[:.-](\d{2})[ T]([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?:\.\d+)?(?:Z|[+-]\d\d:?\d\d)?$/.exec(String(takenAt||'').trim());
 const base=['camera','friends','meal','coffee','family','love','city','sunset','cake','pet','night','sea','mountain','celebrate','weekend'];
 if(!parts)return base;
 const [,year,month,day,hour]=parts.map(Number);
 const date=new Date(Date.UTC(year,month-1,day));
 if(year<1||date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)return base;
 const first=hour<5?['night','friends','meal']:
  hour<9?['sunrise','coffee','meal']:
  hour<11?['camera','city','coffee']:
  hour<14?['meal','friends','coffee']:
  hour<17?['coffee','camera','city']:
  hour<19?['sunset','friends','meal']:
  hour<22?['meal','night','friends']:['night','friends','celebrate'];
 const outing=[0,6].includes(date.getUTCDay())?['weekend','family','love']:[];
 return [...new Set([...first,...outing,...base])].slice(0,15);
}
const STAMP_SECTIONS67=[
 {name:'推荐',groups:[],recommended:true,match:()=>false},
 {name:'分类',groups:Object.keys(sceneGroups),match:k=>sceneGroupFor.has(k),group:v=>sceneGroupFor.get(keyFor68(v))},
 {name:'自定义',groups:[],match:k=>k.startsWith('custom_')}
];
