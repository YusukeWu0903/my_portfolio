import { projects } from '../data/projects';

export const WIDTH = 1536;
export const HEIGHT = 1024;
export const PARK_HEIGHT = 1536;
export const parkArtwork = '/explore/riverside.png';
export const artwork = '/explore/district.png';
export const colors = { games: '#ee753b', tools: '#079797', art: '#aa60ca' };
export const categories = { games: '遊戲開發', tools: '工具開發', art: '互動美術' };

// Positions use the original art's pixels. The silhouette serves both the
// projected mesh and pointer picking. The label sits just above the roof.
export type Site = { name: string; x: number; y: number; shape: number[][] };
const lots: Record<string, Site> = {
  'hex-grid': { name: 'Hex Grid', x: 1082, y: 221, shape: [[964,269],[1012,233],[1116,224],[1170,244],[1203,282],[1186,329],[1135,352],[1044,349],[967,318]] },
  'visual-novel': { name: 'AI 視覺小說', x: 610, y: 320, shape: [[505,372],[589,349],[610,325],[654,334],[702,353],[701,462],[554,497],[506,482]] },
  pivotlens: { name: 'PivotLens', x: 389, y: 240, shape: [[280,325],[290,290],[325,287],[326,251],[427,242],[490,260],[488,501],[413,519],[373,472],[354,451],[280,444]] },
  'fruit-slot': { name: '水果盤', x: 575, y: 528, shape: [[457,578],[496,555],[551,554],[592,533],[634,543],[673,559],[686,653],[532,704],[465,676]] },
  'material-library': { name: 'AI 影音素材庫', x: 211, y: 32, shape: [[46,219],[95,159],[96,91],[144,80],[177,35],[211,33],[243,69],[302,68],[325,112],[329,150],[370,142],[370,206],[130,274],[46,252]] },
  miffy: { name: 'Miffy', x: 1360, y: 24, shape: [[1190,189],[1217,145],[1218,98],[1242,71],[1333,71],[1321,16],[1331,8],[1363,70],[1416,24],[1398,82],[1445,77],[1476,121],[1501,207],[1371,267],[1204,228]] },
  mimi: { name: 'Mimi', x: 1063, y: 377, shape: [[952,422],[1064,378],[1159,397],[1159,426],[1235,440],[1238,511],[1065,568],[950,538]] },
  eris: { name: 'Eris', x: 192, y: 639, shape: [[46,798],[115,771],[137,709],[154,668],[223,646],[258,699],[283,801],[327,824],[329,895],[127,947],[46,915]] },
  'water-sort': { name: '倒水遊戲', x: 1335, y: 610, shape: [[1115,792],[1145,786],[1144,742],[1253,706],[1276,644],[1396,611],[1414,626],[1396,706],[1442,721],[1443,680],[1491,680],[1492,870],[1315,894],[1116,851]] },
};
export const landmarks = projects.flatMap(project => {
  const lot = lots[project.id];
  if (!lot) return [];
  const bottom = Math.max(...lot.shape.map(point => point[1]));
  return [{ ...lot, project, centerY: (lot.y + bottom) / 2 }];
});
export type Landmark = typeof landmarks[number];
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max));
export type View = { x: number; y: number; zoom: number };
export function bounds(view: View, w: number, h: number, height = HEIGHT) {
  const min = Math.max(w / WIDTH, h / height);
  const zoom = clamp(view.zoom, min, Math.max(3.4, min * 2));
  const halfW = w / zoom / 2, halfH = h / zoom / 2;
  return { x: clamp(view.x, halfW, WIDTH - halfW), y: clamp(view.y, halfH, height - halfH), zoom };
}
export function startView(w: number, h: number) {
  return bounds({ x: w < 660 ? 663 : 754, y: 456, zoom: Math.max(w / 1050, h / 718, 0.98) }, w, h);
}
