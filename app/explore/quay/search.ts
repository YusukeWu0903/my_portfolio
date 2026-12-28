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
