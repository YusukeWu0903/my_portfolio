// Local coordinates, metres. Each address keeps its original south-facing entry.
const midnight = 0x182c41, ivory = 0xffebc6, brass = 0xe49b49, steel = 0x506479;
const glass = 'glass', lamp = 'lit';
const { sin, cos, PI } = Math;

function forecourt({round, box, w, d, shadow}, paving) {
  shadow(0, 0, w + 4, d + 4);
  round(0, .09, 0, w + 1.25, .18, d + 1.25, paving, .46);
  round(0, .23, -.15, w + .38, .13, d + .28, midnight, .33);
  for (let i = 0; i < 3; i++) {
    box(0, .22 - i * .055, 3.47 + i * .33, 3.15 + i * .22, .12, .35, i === 1 ? paving : ivory);
  }
}

function vestibule({box, round}, z, accent) {
  box(0, 1.47, z, 2.41, 2.39, .37, midnight);
  for (const side of [-1, 1]) {
    box(.545 * side, 1.42, z + .195, 1.012, 2.13, .068, glass);
    box(.14 * side, 1.38, z + .252, .057, .57, .06, brass);
    box(1.227 * side, 1.51, z + .115, .145, 2.45, .25, accent);
    box(1.58 * side, 1.49, 3.71, .105, 2.6, .105, midnight);
    box(1.58 * side, .385, 3.71, .18, .41, .18, steel);
  }
  round(0, 2.72, 3.24, 3.8, .21, 1.42, accent, .19);
  box(0, 2.63, 3.88, 3.52, .055, .069, lamp);
  for (let i = -4; i <= 4; i++) box(i * .39, 2.847, 3.24, .058, .06, 1.3, midnight);
}

function flowerBox({plant, box}, x, z, width, finish) {
  box(x, .41, z, width, .46, .66, finish);
  box(x, .655, z, width + .06, .085, .7, ivory);
  box(x, .705, z, width - .11, .04, .56, 0x594436);
  for (const i of [-.25, .25]) plant(x + i * width, .72, z, width * .43, 4);
}

// The archive drum and the listening room share a two-storey glazed lobby.
function archive(kit) {
  const {box, round, cyl, beam, sign} = kit;
  const blue = 0x245ab2, aqua = 0x59d8e7, indigo = 0x233e78;
  forecourt(kit, 0xcfd6cd);
  round(.82, 1.56, -.15, 6.95, 2.57, 6.04, glass, .41);
  round(2.12, 3.041, -.24, 4.55, .43, 6.62, ivory, .44);
  round(2.15, 4.27, -.24, 4.32, 2.22, 6.29, blue, .42);
  round(2.15, 5.43, -.24, 4.57, .19, 6.55, midnight, .46);
  round(2.15, 5.595, -.24, 4.68, .18, 6.62, ivory, .43);
  round(2.15, 5.71, -.24, 4.33, .09, 6.27, indigo, .28);
  for (const side of [-1, 1]) {
    const z = -.24 + side * 3.156;
    box(2.5, 4.31, z, 2.8, 1.7, .12, glass);
    for (let i = 0; i < 6; i++) box(1.12 + i * .55, 4.31, z, .085, 1.75, .24, midnight);
    for (const y of [3.45, 5.14]) box(2.49, y, z, 2.93, .095, .25, aqua);
    for (let i = 0; i < 3; i++) box(2.02 + i * .78, 1.48, -.15 + side * 3.03, .087, 2.41, .21, midnight);
  }
  for (let i = -3; i <= 3; i++) {
    box(4.334, 4.28, -.24 + i * .76, .09, 1.55, .63, glass);
    box(4.31, 1.58, -.24 + i * .76, .19, 2.39, .075, indigo);
  }
  for (const z of [-1.58, .54]) {
    round(3.13, 5.87, z, 1.51, .26, 1.65, steel, .16);
    for (let j = 0; j < 7; j++) box(3.13, 6.02, z - .58 + j * .19, 1.27, .055, .1, midnight);
  }
  const x = -1.44, z = -.19;
  cyl(x, 1.62, z, 5.9, 2.69, glass, 5.9, 36);
  cyl(x, 4.49, z, 6.08, 3.19, blue, 6.08, 36);
  for (const [y, dia, height, c] of [
    [.44, 6.05, .3, indigo], [2.97, 6.28, .3, ivory], [3.21, 6.23, .18, aqua],
    [4.32, 6.11, 1.94, midnight], [5.35, 6.22, .16, aqua], [6.07, 6.33, .23, ivory],
    [6.26, 6.14, .17, blue], [6.39, 5.65, .14, steel], [6.51, 5.5, .13, midnight],
  ]) cyl(x, y, z, dia, height, c, dia, 40);
  // Radial audio levels wrap around the façade and read from the side as well.
  for (let i = 0; i < 50; i++) {
    const a = i * PI / 25;
    if (sin(a) > .63 || (sin(a) > .15 && cos(a) < 0)) continue;
    const bar = .28 + 1.41 * Math.abs(sin(a*5) * cos(a*2.5));
    box(x + sin(a) * 3.09, 4.32, z + cos(a) * 3.09, .17, bar, .12, i % 6 ? aqua : ivory, a);
    if (i % 2 === 0) box(x + sin(a) * 2.96, 1.63, z + cos(a) * 2.96, .096, 2.39, .15, indigo, a);
  }
  // Stacked grooves, a pressed label, a spindle and a jointed tonearm.
  for (let i = 0; i < 7; i++) cyl(x, 6.58 + i * .01, z, 5.24 - i * .47, .017, i % 2 ? midnight : 0x304764, 5.24 - i * .47, 40);
  cyl(x, 6.663, z, 2.05, .04, aqua);
  cyl(x, 6.687, z, 1.43, .04, 0x247dc6);
  cyl(x, 6.77, z, .28, .19, ivory);
  cyl(1.57, 6.23, -1.93, .76, .99, midnight);
  cyl(1.57, 6.76, -1.93, .59, .14, brass);
  beam(1.57, 6.78, -1.93, 1.05, 6.85, .31, .15, ivory);
  beam(1.05, 6.85, .31, .4, 6.85, .88, .15, ivory);
  box(.4, 6.8, .88, .57, .25, .33, brass, .65);
  vestibule(kit, 2.81, blue);
  box(2.52, 3.98, 2.978, 2.755, .769, .243, midnight);
  sign(2.52, 3.98, 3.106, 2.62, .64, 'WAVE', indigo, ivory);
  for (const side of [-1, 1]) flowerBox(kit, 3.085 * side, 3.53, 1.92, blue);
}

// Progressive roof heights turn the three connected office bays into a skyline.
function exchange(kit) {
  const {box, round, sign, beam} = kit;
  const pine = 0x106562, mint = 0x68dbb1, pearl = 0xd9e7d8;
  forecourt(kit, 0xe1d9c2);
  round(0, 1.75, -.12, 7.85, 2.96, 6.29, glass, .5);
  for (const y of [.43, 3.09]) round(0, y, -.12, 8.08, .29, 6.47, pine, .51);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) box(3.935 * side, 1.76, j * .8 - 2.5, .18, 2.6, .09, pine);
    for (let j = 0; j < 3; j++) box(side * (1.96 + j*.7), 1.76, 3.04, .1, 2.6, .16, pine);
  }
  round(0, 3.36, -.12, 8.27, .254, 6.64, pearl, .49);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 2.45, top = 6.4 + 1.52 * i, H = top - 3.45;
    const z = -.35 - i * .21, depth = 5.78 - .34*i;
    round(x, 3.45 + H / 2, z, 2.49, H, depth, glass, .22);
    round(x, top, z, 2.62, .21, depth+.14, pearl, .22);
    round(x, top + .16, z, 2.5, .16, depth+.09, mint, .19);
    round(x, top + .28, z, 2.26, .13, depth-.24, pine, .16);
    for (let j = -2; j <= 2; j++) box(x, top + .38, z + j * .72, 1.7, .081, .61, glass);
    for (const s of [-1, 1]) {
      const Z = z + depth / 2 * s;
      for (let j = -1; j <= 1; j++) {
        box(x + j*.82, 3.45 + H/2, Z, .098, H, .26, pine);
      }
      box(x-.99, 3.45 + H/2, Z, .18, H, .42, i === 1 ? mint : pearl);
      for (let j = 1; j < i+2; j++) box(x, 3.45 + H*j/(i+2), Z, 2.44, .094, .16, pine);
      for (let k = -3; k <= 3; k++) {
        if ((i === 0 && s < 0) || (i === 2 && s > 0)) box(x+1.24*s, 3.45+H/2,z+k*.71,.19,H,.067,pine);
      }
    }
  }
  // Candlestick ticker in a deep frame, rising mint average plotted separately.
  for (const x of [-3.22, -.61, 2.91]) {
    box(x, 4.48, 2.54, .117, 2.03, .202, pine);
    beam(x, 5.26, 2.52, x, 4.64, 1.71, .116, midnight);
    beam(x, 3.74, 2.52, x, 3.74, 1.72, .101, steel);
  }
  box(0, 4.6, 2.67, 7.28, 2.28, .35, pine);
  box(0, 4.6, 2.853, 7, 2.05, .058, midnight);
  for (const y of [4.08, 4.59, 5.1]) box(0, y, 2.899, 6.94, .017, .018, steel);
  const ticks = [3.94,4.1,4.25,4.05,4.29,4.65,4.34,4.59,4.82,4.7,4.81,5.12,4.94,5.24];
  for (let j = 0; j < ticks.length; j++) {
    const x = (j - 6.5) * .473, y = ticks[j], c = y < ticks[j-1] ? mint : 0xff7755;
    box(x, y, 2.932, .057, .669, .06, c);
    box(x, y, 2.94, .268, j%3===0?.3:.43, .09, c);
    if(j)beam(x-.473, 3.82+(j-1)*.084,3.01,x,3.82+j*.084,3.01,.046,brass);
  }
  vestibule(kit, 3, pine);
  box(0, 3.119, 3.66, 3.58, .591, .25, pine);
  sign(0, 3.119, 3.791, 3.45, .53, 'PivotLens', pine, 0xc2ffe1);
  for(const s of [-1, 1]) flowerBox(kit, 2.83*s, 3.57, 1.82, pine);
}

// The clerestories are closed at both ends and supported by brick piers.
function press(kit) {
  const {box, round, cyl, sign, beam} = kit;
  const brick = 0xbc4826, orange = 0xe16a32, paper = 0xffebca;
  const inks = [0x079ed1, 0xe04383, 0xffc21d, 0x18283d];
  forecourt(kit, 0xdbc5aa);
  round(0, 2.236, -.1, 9.71, 3.91, 6.36, orange, .2);
  for(const y of [.5, 2.88, 4.11]) box(0, y, -.1, 9.87, .227, 6.48, y<1?brick:paper);
  for(let i = 0; i < 3; i++) {
    const x = (i - 1)*3.19;
    // Slanted standing seam roof, north light and exposed gable truss.
    box(x, 4.99, -.1, 3.69, .19, 6.86, brick, 0, .434);
    for(let j = -3; j <= 3; j++) box(x+.49*j, 5.111+.227*j, -.1, .057, .07, 6.88, orange, 0, .434);
    box(x+1.53, 4.9, -.1, .12, 1.37, 6.41, glass);
    for(let j = -4; j <= 4; j++) box(x+1.6, 4.9, -.1+.76*j, .1, 1.45, .084, midnight);
    for(const side of [-1, 1]){
      const z = -.1+3.16*side;
      for(let j = 0; j < 12; j++) {
        const height = .07 + j*.122;
        box(x-1.46+j*.266, 4.174+height/2, z, .268, height, .11, glass);
      }
      beam(x-1.65, 4.237, z+side*.15, x+1.64, 5.76, z+side*.15, .146, paper);
      for(let j = 1; j < 5; j++) box(x-1.59+j*.775, 4.2+j*.179, z+.13*side, .095, .361*j, .12, brick);
      box(x, 3.49, z, 2.663, .88, .149, glass);
      for(let j = -2; j <= 2; j++) box(x+j*.47, 3.51, z+side*.102, .067, .89, .092, midnight);
      box(x, 1.68, z, 2.63, 1.99, .129, glass);
      for(let j = -1; j <= 1; j++) box(x+j*.65, 1.68, z+side*.092, .09, 2.02, .065, midnight);
    }
  }
  for(const side of [-1, 1]){
    for(let j = -1; j <= 1; j++){
      const z = -.1+j*1.93;
      box(4.87*side, 1.77, z, .13, 1.91, 1.53, glass);
      box(4.89*side, 3.494, z, .126, .81, 1.52, glass);
      box(4.99*side, 1.77, z,.12,1.91,.09,midnight);
      box(4.99*side, 1.72, z,.12,.074,1.57,midnight);
    }
    for(let j = 0; j < 4; j++) box(-4.74+j*3.16, 2.22, -.1+side*3.22, .23, 3.93, .24, brick);
  }
  vestibule(kit, 3.13, brick);
  box(0, 3.39, 3.41, 3.1, .841, .53, paper);
  sign(0, 3.398, 3.68, 3, .72, 'PRINT', paper, brick);
  // Four exposed ink drums and a paper delivery trolley under the storefront.
  box(-3.14,.504,3.53,2.78,.42,.84,brick);
  for(let j=0;j<4;j++){
    const x=-4.118+j*.653;
    cyl(x,1.268,3.58,.56,1.157,inks[j]);
    cyl(x,1.894,3.58,.59,.092,paper);
    cyl(x,1.947,3.58,.208,.027,midnight);
    box(x,1.295,3.863,.369,.34,.043,paper);
    sign(x,1.295,3.89,.35,.318,'CMYK'[j],paper,midnight);
  }
  box(3.55,.49,3.615,1.65,.203,.86,steel);
  for(const s of [-1,1])cyl(3.55+s*.608,.33,3.885,.32,.22,midnight,.32,12,0,0,PI/2);
  for(let i=0;i<4;i++)box(3.55,.68+i*.19,3.62,1.41,.169,.72,i%2?ivory:0xd2ab75);
  flowerBox(kit,2.23,3.582,.798,brick);
}

export function west(kit, id) {
  if (id === 'material-library') archive(kit);
  if (id === 'pivotlens') exchange(kit);
  if (id === 'print-ledger') press(kit);
}
