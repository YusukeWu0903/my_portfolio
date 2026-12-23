import { projects } from '../../data/projects';
import { landmarks, type Landmark } from '../city';

// The map is a fixed camera plate. Each footprint is shared by picking and
// projection. New projects occupy peripheral lots, never the park or tram line.
const footprints: Record<string,number[][]> = {
  'hex-grid': [[957,353],[1035,318],[1129,318],[1210,352],[1203,415],[1153,457],[1004,456],[957,418]],
  'visual-novel': [[521,493],[539,482],[539,464],[576,454],[577,439],[630,432],[648,424],[677,433],[719,453],[720,470],[734,476],[734,544],[607,577],[521,543]],
  pivotlens: [[291,330],[389,291],[435,303],[456,304],[464,310],[464,478],[353,525],[291,492]],
  'fruit-slot': [[377,626],[498,580],[560,599],[565,726],[431,763],[377,727]],
  'material-library': [[87,130],[137,113],[144,95],[211,78],[259,95],[262,108],[312,128],[312,226],[164,278],[87,231]],
  miffy: [[1255,179],[1287,133],[1328,112],[1436,138],[1460,186],[1450,251],[1411,293],[1259,255]],
  mimi: [[972,533],[1028,509],[1088,510],[1134,527],[1134,636],[1091,661],[972,648]],
  eris: [[75,828],[105,816],[106,795],[121,765],[143,748],[177,742],[200,754],[219,778],[232,820],[264,830],[264,895],[144,937],[75,901]],
  'water-sort': [[1230,797],[1328,748],[1411,765],[1411,787],[1455,801],[1455,869],[1357,922],[1230,884]],
};
const reserves = [[104,385],[1417,389],[527,863],[1090,971]];
export const parkLots = projects.flatMap<Landmark>(project => {
  const shape = footprints[project.id];
  if (!shape) {
    const additions = projects.filter(p => !footprints[p.id]);
    const parcel = reserves[additions.indexOf(project)];
    if (!parcel) return []; // Remains accessible in search if all lots are occupied.
    const [x,bottom] = parcel;
    const y = bottom - 83;
    return [{ project, name: project.title.split('·')[0].trim(), x, y, centerY:y+46,
      shape:[[x-51,y+19],[x,y],[x+51,y+19],[x+51,bottom-16],[x,bottom],[x-51,bottom-16]] }];
  }
  const xs = shape.map(p=>p[0]), ys = shape.map(p=>p[1]);
  const y = Math.min(...ys)-6;
  return [{project, name:landmarks.find(p=>p.project.id===project.id)?.name ?? project.title,
    x:(Math.min(...xs)+Math.max(...xs))/2, y, centerY:(y+Math.max(...ys))/2, shape}];
});
export const addedLots = parkLots.filter(lot => !footprints[lot.project.id]);
