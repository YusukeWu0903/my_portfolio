import { projects } from '../../data/projects';
import { varietyGames } from '../../data/variety';
import { galleryFloors, parkSiteId } from '../park/lots';
import { venues } from './venues';

// Keep C# distinct from C, but let HD‑2D, HD 2D and hd2d resolve to one badge.
const fold = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[\s‐‑‒–—·_.-]+/g, '');

const entries = venues.flatMap(([site, name, district, kind]) => {
  if (site === 'variety') {
    // The programmes share one studio postcard. Keep the matched title visible.
    return [{
      id: site, title: name + '・明日之星', icon: undefined, kind,
      subtitle: district + ' · 週末綜藝',
      keywords: [site, name, district, '明日之星', '週末綜藝'].map(fold),
      details: varietyGames.map(g => ({ label: g.title, keys: [g.title, g.id].map(fold) })),
    }];
  }

  return projects.filter(p => parkSiteId(p.id) === site).map(project => {
    const floor = galleryFloors.findIndex(f => f.id === project.id) + 1;
    const aliases = project.id === 'hex-grid' ? ['邊境集結', '雨夜商店街', '王國戰記']
      : floor ? ['角色館', '動態立繪', '互動美術', floor + 'F', floor + '樓']
      : project.casino ? ['賭場', '休閒博弈', '休閒博奕', project.casino.name] : [];
    const subtitle = floor ? name + ' · ' + floor + 'F' : project.casino ? name : district + ' · ' + name;
    return {
      id: project.id, title: project.title, icon: project.casino?.icon || project.icon, kind,
      subtitle,
      keywords: [project.id, project.title, project.category, name, district, ...aliases].map(fold),
      details: [project.badge, ...project.tags].map(label => ({ label, keys: [fold(label)] })),
    };
  });
});

export function searchQuay(query: string) {
  const key = fold(query);
  return entries.flatMap(({ keywords, details, ...item }) => {
    if (!query.trim() || (key && keywords.some(word => word.includes(key)))) return [item];
    const detail = key && details.find(d => d.keys.some(word => word.includes(key)));
    return detail ? [{ ...item, subtitle: item.subtitle + ' · ' + detail.label }] : [];
  });
}

// Additional intent matches for the new guide. Keep the original layout's matching unchanged.
const related:Record<string,string[]> = {
  pivotlens:['股票','股市','股票篩選','金融','投資','K線','技術分析'],
  'material-library':['聲音','音效','影片檢索','聲音辨識','音訊','素材搜尋'],
  'print-ledger':['帳務','印刷報價','估價','模擬訂單','月底對帳'],
  'visual-novel':['文字冒險','劇情','音效','對話','小說遊戲'],
  'hex-grid':['策略','回合制','六角格','3D','立體戰場','王道動漫風','王道動漫','動漫','都市獵妖','雨夜','飛簷走壁'],
  'borrowed-dawn':['肉鴿','塔防','守城','骰子遊戲'],
  'fruit-slot':['水果機','老虎機','拉霸','轉輪'],
  variety:['小遊戲','派對遊戲','迷你遊戲','記憶遊戲','棒球','綜藝節目'],
};
const catalogue=entries.map(entry=>{
  const project=projects.find(p=>p.id===entry.id);
  const words=[...(related[entry.id]??[])];
  if(project?.featured)words.push('代表作','代表作品','精選','主打');
  if(project?.caseStudy)words.push('作品介紹','專案介紹','開發故事','案例');
  if(entry.id==='variety'||project?.category==='games')words.push('試玩','遊戲開發作品');
  if(project?.category==='tools')words.push('程式工具','實用工具');
  if(project?.category==='art')words.push('動態角色','角色動畫','立繪','角色美術');
  return {entry,words:words.map(fold),description:fold(project?.description??'')};
});

export function discover(query:string) {
  const key=fold(query);
  const direct=searchQuay(query);
  if(!key)return direct;
  const found=new Set(direct.map(row=>row.id));
  for(const {entry,words,description} of catalogue) {
    if(found.has(entry.id))continue;
    if(words.includes(key)||(key.length>=2 && description.includes(key))){
      const {id,title,subtitle,icon,kind}=entry;
      direct.push({id,title,subtitle,icon,kind});
    }
  }
  return direct;
}
