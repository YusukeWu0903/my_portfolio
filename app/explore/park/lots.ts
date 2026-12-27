import { projects, type PortfolioProject } from '../../data/projects';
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
type CasinoGame = PortfolioProject & { casino: NonNullable<PortfolioProject['casino']> };
export const casinoGames = projects.filter((p): p is CasinoGame => !!p.casino);
export const shortcutIcon = (game: CasinoGame) => game.casino.icon || game.icon || game.image;
const gameIds = new Set(casinoGames.map(p => p.id));
export const casinoId = casinoGames[0]?.id;
export const parkSiteId = (id: string) => gameIds.has(id) ? casinoId
  : galleryFloors.some(f => f.id === id) ? galleryId : id;

const footprints: Record<string,number[][]> = {
  'hex-grid': [[957,353],[1035,318],[1129,318],[1210,352],[1203,415],[1153,457],[1004,456],[957,418]],
  'visual-novel': [[521,493],[539,482],[539,464],[576,454],[577,439],[630,432],[648,424],[677,433],[719,453],[720,470],[734,476],[734,544],[607,577],[521,543]],
  pivotlens: [[291,330],[389,291],[435,303],[456,304],[464,310],[464,478],[353,525],[291,492]],
  casino: [[502,1182],[531,1166],[535,1146],[575,1129],[575,1121],[626,1100],[702,1100],[702,1090],[745,1079],[745,1058],[784,1040],[814,1040],[807,1032],[828,1024],[830,1011],[850,1004],[870,988],[890,1004],[910,1011],[912,1024],[933,1032],[928,1040],[957,1040],[997,1058],[997,1078],[1039,1090],[1040,1100],[1123,1100],[1166,1122],[1166,1132],[1209,1150],[1209,1169],[1241,1183],[1241,1278],[1175,1310],[1071,1310],[1071,1347],[674,1347],[674,1310],[571,1310],[502,1278]],
  'material-library': [[87,130],[137,113],[144,95],[211,78],[259,95],[262,108],[312,128],[312,226],[164,278],[87,231]],
  'print-ledger': [[1255,179],[1287,133],[1328,112],[1436,138],[1460,186],[1450,251],[1411,293],[1259,255]],
  [galleryId]: [[972,533],[1028,509],[1088,510],[1134,527],[1134,636],[1091,661],[972,648]],
  // The observatory by the west path is vacant in this illustration.
  'borrowed-dawn': [[75,826],[105,818],[105,797],[114,790],[122,766],[142,747],[168,744],[189,748],[208,764],[220,792],[228,801],[228,812],[262,823],[262,893],[232,899],[230,911],[125,921],[75,897]],
  'water-sort': [[1230,797],[1328,748],[1411,765],[1411,787],[1455,801],[1455,869],[1357,922],[1230,884]],
};
// Only explicitly placed sites get a building. Unassigned projects stay in search.
export const parkLots = projects.flatMap<Landmark>(project => {
  if (parkSiteId(project.id) !== project.id) return [];
  const shape = footprints[project.casino ? 'casino' : project.id];
  if (!shape) return [];
  const xs = shape.map(p=>p[0]), ys = shape.map(p=>p[1]);
  const y = Math.min(...ys)-6;
  const name = project.casino ? casinoName
    : project.id === galleryId ? galleryName
    : project.id === 'borrowed-dawn' ? '借來的明天'
    : landmarks.find(p=>p.project.id===project.id)?.name ?? project.title.split('·')[0].trim();
  return [{project, name,
    x:(Math.min(...xs)+Math.max(...xs))/2, y, centerY:(y+Math.max(...ys))/2, shape}];
});
export const parkTourIds = projects.filter(p => parkLots.some(lot => lot.project.id === parkSiteId(p.id))).map(p=>p.id);
