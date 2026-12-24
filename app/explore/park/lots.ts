import { projects } from '../../data/projects';
import { landmarks, type Landmark } from '../city';

// Each physical site has a single polygon, label and minimap marker.
// Its ground floor represents the site, while each floor keeps its own URL.
export const galleryFloors = [
  { id: 'miffy', name: 'Miffy' },
  { id: 'mimi', name: 'Mimi' },
  { id: 'eris', name: 'Eris' },
];
export const galleryId = galleryFloors[0].id;
export const galleryName = '角色立繪館';
export const casinoName = '河畔娛樂城';
export const casinoGames = projects.filter(p => p.casino);
const gameIds = new Set(casinoGames.map(p => p.id));
export const casinoId = casinoGames[0]?.id;
export const parkSiteId = (id: string) => gameIds.has(id) ? casinoId
  : galleryFloors.some(f => f.id === id) ? galleryId : id;

const footprints: Record<string,number[][]> = {
  'hex-grid': [[957,353],[1035,318],[1129,318],[1210,352],[1203,415],[1153,457],[1004,456],[957,418]],
  'visual-novel': [[521,493],[539,482],[539,464],[576,454],[577,439],[630,432],[648,424],[677,433],[719,453],[720,470],[734,476],[734,544],[607,577],[521,543]],
  pivotlens: [[291,330],[389,291],[435,303],[456,304],[464,310],[464,478],[353,525],[291,492]],
  casino: [[377,626],[498,580],[560,599],[565,726],[431,763],[377,727]],
  'material-library': [[87,130],[137,113],[144,95],[211,78],[259,95],[262,108],[312,128],[312,226],[164,278],[87,231]],
  'print-ledger': [[1255,179],[1287,133],[1328,112],[1436,138],[1460,186],[1450,251],[1411,293],[1259,255]],
  [galleryId]: [[972,533],[1028,509],[1088,510],[1134,527],[1134,636],[1091,661],[972,648]],
  'water-sort': [[1230,797],[1328,748],[1411,765],[1411,787],[1455,801],[1455,869],[1357,922],[1230,884]],
};
// Only explicitly placed sites get a building. Unassigned projects stay in search.
export const parkLots = projects.flatMap<Landmark>(project => {
  if (parkSiteId(project.id) !== project.id) return [];
  const shape = footprints[project.casino ? 'casino' : project.id];
  if (!shape) return [];
  const xs = shape.map(p=>p[0]), ys = shape.map(p=>p[1]);
  const y = Math.min(...ys)-6;
  const name = project.casino ? casinoName : project.id === galleryId ? galleryName : landmarks.find(p=>p.project.id===project.id)?.name ?? project.title.split('·')[0].trim();
  return [{project, name,
    x:(Math.min(...xs)+Math.max(...xs))/2, y, centerY:(y+Math.max(...ys))/2, shape}];
});
export const parkTourIds = projects.filter(p => parkLots.some(lot => lot.project.id === parkSiteId(p.id))).map(p=>p.id);
