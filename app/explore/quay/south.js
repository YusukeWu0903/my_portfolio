// The two waterfront venues are built in the same local frame as their lots.
// Their porches face +Z. The garden paths and fountain aprons stay clear.
const ivory = 0xffefda;
const gold = 0xf7bc54;
const bronze = 0xa76c37;
const pi = Math.PI;
const sides = [-1, 1];

function gallery({ box, round, cyl, ball, beam, sign, plant, shadow }) {
  const plum = 0x563860, violet = 0x89589f, blush = 0xf9adb4, rose = 0xbd557b;
  const wall = 0xeac4e5;
  shadow(0, 0, 15, 12);
  round(0, .115, .21, 11.95, .23, 10.27, 0xceb5a1, .94);
  round(0, .235, .21, 11.83, .08, 10.15, 0xf3dccc, .89);
  round(0, .39, -.15, 10.57, .32, 8.07, plum, 1.63);

  // A continuous glass gallery and a cylindrical stairwell. Fascia colours
  // and the names on the stair landings follow the actual floor order.
  const floors = [
    [.51, 2.84, 'Miffy', rose],
    [2.97, 5.05, 'Mimi', violet],
    [5.2, 7.24, 'Eris', 0x9f6851],
  ];
  for (const [bottom, top, name, accent] of floors) {
    const y = (bottom + top) / 2;
    const h = top - bottom;
    round(0, y, -.15, 9.96, h, 7.49, 'glass', 1.43);
    round(0, top - .13, -.15, 10.36, .24, 7.91, violet, 1.57);
    round(0, top + .05, -.15, 10.65, .18, 8.14, ivory, 1.66);
    round(0, top + .15, -.15, 10.57, .06, 8.05, blush, 1.62);
    for (const s of sides) {
      // Deep window reveals on the side returns and rear.
      for (let j = -3; j <= 3; j++) {
        box(5.02*s, y, -.15 + j*.68, .21, h, .095, wall);
      }
      for (let j = -4; j <= 4; j++) {
        box(j*.83, y, -.15 + s*3.76, .086, h, .15, plum);
      }
      for (const t of sides) {
        for (let j = 1; j < 4; j++) {
          const angle = j*pi/8;
          box(s*(3.55 + 1.46*Math.cos(angle)), y, -.15 + t*(2.315 + 1.46*Math.sin(angle)),
            .25, h, .095, blush, -s*t*angle);
        }
      }
    }
    // Recessed exhibition windows with a pair of linear ceiling lights.
    box(.5, top-.34, 3.658, 5.86, .056, .07, 'lit');
    box(.5, bottom+.24, 3.658, 5.86, .1, .07, wall);
    cyl(-3.39, y, 2.31, 3.19, h+.06, accent);
    cyl(-3.39, top-.11, 2.31, 3.39, .18, ivory);
    cyl(-3.39, top+.01, 2.31, 3.29, .11, blush);
    round(-3.39, y, 3.89, 2.28, 1.09, .32, ivory, .145);
    sign(-3.39, y, 4.061, 2.09, .88, name, accent, ivory);
  }

  // Pink ceramic fluting wraps the stair and a projecting eastern bay.
  for (let i = 0; i < 10; i++) {
    const a = -.81 - i*.217;
    cyl(-3.39 + 1.6*Math.sin(a), 3.92, 2.31 + 1.6*Math.cos(a), .115, 6.86, blush, .115, 8);
  }
  for (let i = 0; i < 6; i++) {
    box(2.46 + i*.181, 5.05, 3.79, .103, 4.23, .39, i%2 ? blush : wall);
  }
  cyl(-3.39, 7.4, 2.31, 3.43, .21, violet);
  cyl(-3.39, 7.57, 2.31, 3.07, .18, ivory);
  cyl(-3.39, 7.67, 2.31, 2.71, .12, 'glass');
  for (let i = 0; i < 4; i++) box(-3.39, 7.75, 2.31, .055, .056, 2.77, gold, i*pi/4);

  // A ceramic artist's palette with raised pigment wells and a diagonal
  // brush. The dark thumb well is set into the edge of the roof medallion.
  round(0, 7.46, -.15, 10.44, .18, 7.93, plum, 1.57);
  const px = .89, pz = -.33;
  cyl(px, 7.65, pz, 6.29, .28, violet);
  cyl(px, 7.85, pz, 6.1, .15, blush);
  cyl(px, 8, pz, 5.86, .19, ivory);
  cyl(px-1.81, 8.11, pz+1.12, .92, .06, 0xc18671);
  cyl(px-1.81, 8.15, pz+1.12, .69, .044, plum);
  const paint = [0xed446a, 0xff8835, 0xf5c324, 0x41b78d, 0x409acd, 0x8d60cb];
  paint.forEach((c,i) => {
    const a = -1.54 + i*.71;
    const x = px+2.13*Math.sin(a), z = pz-2.13*Math.cos(a);
    cyl(x, 8.12, z, 1.025, .086, 0xe6c0aa, 1.025, 16);
    ball(x, 8.2, z, .93, .246, .94, c);
  });
  // In the local XZ plane the brush points down and left.
  // Two brass saddles fasten the handle to the palette.
  for (const dx of [-.45, 1.39]) {
    box(px+dx, 8.245, pz+.35-dx, .3, .32, .37, bronze, .78);
  }
  beam(px-1.31, 8.43, pz+1.65, px+2.55, 8.43, pz-2.17, .24, 0x9c4c38);
  box(px-.93, 8.46, pz+1.25, .92, .38, .44, gold, .78);
  ball(px-1.77, 8.46, pz+2.07, .91, .5, .88, rose);
  cyl(px+2.49, 8.43, pz-2.12, .31, .4, gold, .19, 12, .78, 0, -pi/2);

  // Glass doors, petal-coloured canopy and a paired border of flowers.
  box(.43, .35, 4.47, 3.44, .15, 1.22, ivory);
  for (const s of sides) {
    box(.43+s*.567, 1.47, 3.744, 1.094, 2.05, .26, plum);
    box(.43+s*.567, 1.5, 3.906, .958, 1.84, .067, 'glass');
    box(.43+s*.174, 1.44, 3.975, .063, .62, .063, gold);
    cyl(.43+s*1.59, 1.47, 4.49, .13, 2.36, plum);
    cyl(.43+s*1.59, .49, 4.49, .22, .39, gold);
    const x = s < 0 ? -3.65 : 3.86;
    round(x, .469, 4.52, 2.28, .44, .76, violet, .25);
    round(x, .697, 4.52, 2.35, .13, .85, ivory, .27);
    for (let j = -1; j <= 1; j++) {
      plant(x+j*.69, .72, 4.54, .83);
      ball(x+j*.66, 1.04, 4.8, .24, .26, .28, j===0 ? rose : blush);
    }
  }
  round(.43, 2.62, 4.16, 4.13, .16, 1.84, plum, .78);
  round(.43, 2.78, 4.16, 4.28, .22, 1.86, blush, .8);
  round(.43, 2.919, 4.14, 4.16, .073, 1.76, ivory, .78);
  for (let i = 0; i < 3; i++) {
    box(.43, .08+i*.068, 5.74-i*.28, 3.83-i*.13, .15+i*.136, .32, i===0?0xccafa3:ivory);
  }
}

function casino({ box, round, cyl, ball, sign, plant, shadow }) {
  const pine = 0x064945, teal = 0x087163, ink = 0x122c34, red = 0xc12939;
  shadow(0, 0, 17, 12.5);
  round(0, .12, .17, 14.17, .24, 10.41, 0xb2a18d, .96);
  round(0, .27, .17, 13.92, .15, 10.21, 0xf2d8ac, .85);
  round(0, .51, -.2, 12.64, .35, 8.15, ink, 1.3);
  round(0, 3.28, -.38, 12.21, 5.52, 7.51, 'glass', 1.26);
  for (const y of [.72, 3.21, 5.82]) {
    round(0, y, -.38, 12.63, .31, 7.88, pine, 1.5);
    round(0, y+.17, -.38, 12.7, .081, 7.92, gold, 1.53);
  }
  for (const s of sides) {
    for (let i = -3; i <= 3; i++) {
      box(s*6.137, 3.35, -.38+i*.75, .12, 5.1, .115, bronze);
    }
    for (let i = -6; i <= 6; i++) {
      box(i*.76, 3.31, -.38 + s*3.79, .107, 5.08, .13, gold);
    }
    for (const t of sides) {
      for (let i = 1; i < 5; i++) {
        const a = i*pi/10;
        box(s*(4.845+1.27*Math.cos(a)), 3.32, -.38+t*(2.495+1.27*Math.sin(a)), .19, 5.09, .115, gold, -s*t*a);
      }
    }
    // Two faceted towers connect to the gaming floor and its roofline.
    const x = 4.64*s;
    cyl(x, 3.18, 2.74, 3.15, 5.44, pine, 3.15, 12, pi/12);
    for (const y of [1, 5.14, 5.84]) cyl(x, y, 2.74, 3.31, .17, gold, 3.31, 12, pi/12);
    for (let i = -3; i <= 3; i++) {
      const a = i*pi/6;
      box(x+1.54*Math.sin(a), 3.1, 2.74+1.54*Math.cos(a), .59, 3.77, .15, 'glass', a);
      box(x+1.65*Math.sin(a), 3.1, 2.74+1.65*Math.cos(a), .084, 3.86, .081, gold, a);
    }
    cyl(x, 6.17, 2.74, 3.21, .54, teal, 2.45, 12, pi/12);
    cyl(x, 6.47, 2.74, 2.5, .1, gold, 2.5, 12, pi/12);
    cyl(x, 6.62, 2.74, 2.01, .26, ink, 1.54, 12);
    cyl(x, 6.88, 2.74, .43, .47, bronze);
    ball(x, 7.23, 2.74, .65, .65, .65, 'lit');
  }
  // A stepped Art Deco parapet with fluted brass piers and a roulette well.
  round(0, 6.08, -.38, 12.78, .31, 8.02, pine, 1.48);
  round(0, 6.29, -.38, 12.61, .13, 7.84, gold, 1.42);
  round(0, 6.45, -.38, 12.35, .23, 7.6, teal, 1.35);
  for (const s of sides) {
    for (let j = 0; j < 5; j++) {
      const x = s*(4.1+j*.388);
      box(x, 6.62, -.79, .23, .15, 4.56, pine);
      box(x, 6.71, -.79, .071, .062, 4.45, gold);
    }
  }
  const z = -.56;
  cyl(0, 6.83, z, 7.36, .57, pine, 7.13, 48);
  cyl(0, 7.19, z, 7.31, .2, gold, 7.31, 48);
  cyl(0, 7.31, z, 7, .16, 0x924530, 7, 48);
  cyl(0, 7.4, z, 6.64, .069, ivory, 6.64, 48);
  for (let i = 0; i < 32; i++) {
    const a = i*pi/16;
    const c = i===0 ? 0x00a576 : i%2 ? red : ink;
    box(2.89*Math.sin(a), 7.48, z+2.89*Math.cos(a), .503, .105, .8, c, a);
    box(2.33*Math.sin(a), 7.47, z+2.33*Math.cos(a), .056, .14, .46, gold, a);
  }
  cyl(0, 7.49, z, 4.21, .16, bronze, 4.21, 40);
  cyl(0, 7.64, z, 3.96, .34, pine, 2.36, 32);
  cyl(0, 7.91, z, 2.37, .26, gold, 1.67, 24);
  cyl(0, 8.22, z, 1.43, .56, bronze, .65);
  cyl(0, 8.54, z, .34, .8, gold);
  for (let i = 0; i < 4; i++) {
    const a = i*pi/2+.49;
    box(.67*Math.sin(a), 8.56, z+.67*Math.cos(a), .14, .15, 1.39, gold, a);
    ball(1.4*Math.sin(a), 8.56, z+1.4*Math.cos(a), .32, .32, .32, gold);
  }
  ball(0, 8.97, z, .56, .56, .56, 'lit');
  // The moving ball is parented to a separate rotor in district.js.

  // The central fan is anchored to a deep porte-cochère with brass columns.
  for (let j = -5; j <= 5; j++) {
    const top = 7.61-Math.abs(j)*.42;
    const x = j*.483;
    box(x, (top+3.25)/2, 3.66, .489, top-3.25, .68, pine);
    box(x, (top+3.25)/2, 4.025, .16, top-3.25, .14, gold);
    box(x, top, 3.66, .497, .13, .78, gold);
  }
  for (const s of sides) {
    box(s*.737, 1.72, 3.57, 1.44, 2.55, .24, ink);
    box(s*.737, 1.71, 3.73, 1.23, 2.23, .09, 'glass');
    box(s*.195, 1.7, 3.82, .088, .78, .11, gold);
    for (const x of [2.23, 2.66]) {
      cyl(s*x, 1.79, 4.64, .23, 2.92, gold, .23, 12);
      cyl(s*x, .6, 4.64, .35, .53, pine, .35, 12);
      cyl(s*x, 3.02, 4.64, .36, .32, bronze, .36, 12);
    }
    const x = s*4.73;
    round(x, .59, 4.81, 2.56, .49, .73, pine, .25);
    round(x, .86, 4.81, 2.61, .1, .79, gold, .26);
    for (let j = -1; j <= 1; j++) plant(x+.76*j, .89, 4.8, .94);
  }
  round(0, 3.19, 4.17, 6.54, .21, 2.23, gold, .58);
  round(0, 3.61, 4.17, 6.49, .72, 2.19, ink, .54);
  round(0, 4.02, 4.17, 6.59, .15, 2.26, gold, .55);
  round(0, 4.15, 4.17, 6.32, .16, 2.04, teal, .46);
  sign(0, 3.61, 5.279, 4.48, .663, 'RIVERSIDE', ink, 0xffdc89);
  for (const s of sides) {
    for (let j = 0; j < 4; j++) box(s*(2.29+j*.12), 3.6, 5.272, .05, .54, .065, 'lit');
  }
  box(0, 5.665, 4.08, 1.23, 1.23, .28, bronze, 0, pi/4);
  box(0, 5.665, 4.265, 1.908, 1.908, .19, gold, 0, pi/4);
  box(0, 5.665, 4.378, 1.64, 1.64, .1, ink, 0, pi/4);
  sign(0, 5.69, 4.451, 1.36, 1.36, '♠', null, 0xffda75);
  for (let i = 0; i < 3; i++) {
    box(0, .076+i*.057, 5.93-i*.298, 4.99-.22*i, .12+i*.114, .31, ivory);
    box(0, .093+i*.057, 5.93-i*.298, 2.26, .135+i*.114, .313, red);
  }
  box(0, .375, 4.493, 2.26, .06, 1.45, red);
}

export function south(kit, id) {
  if (id === 'miffy') gallery(kit);
  if (id === 'fruit-slot') casino(kit);
}
