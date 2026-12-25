// Buildings use local plot coordinates (+z faces the street). All opaque parts
// go through the district's shared batches, including the miniature roof game.
const ink = 0x192943, stone = 0xf2dec2, bronze = 0xbe7840, gold = 0xffbd49;
const { sin, cos, PI } = Math;
const sides = [-1, 1];

function arena({box, round, cyl, beam, ball, plant, sign, shadow}) {
  const navy = 0x273c70, lapis = 0x3e609c, linen = 0xffefbe;
  const hex = (y, diameter, height, c, top = diameter) =>
    cyl(0, y, 0, diameter, height, c, top, 6, PI/6);

  // The six glazed faces set back beneath an outward-raking grandstand.
  shadow(.3, -.3, 13, 10.4);
  round(0,.09,.03,10.55,.18,8.58,0xd5b995,1.53);
  hex(.22,10.08,.16,stone);
  hex(.42,8.66,.32,navy);
  hex(1.64,8.39,2.21,'glass');
  hex(2.82,8.84,.18,ink);
  hex(3.02,9.13,.23,gold);
  hex(3.62,9.03,1.04,navy,9.81);
  hex(4.23,10,.23,ink);
  hex(4.43,10.09,.18,bronze,9.99);
  hex(4.62,10.01,.22,gold,9.77);
  hex(4.78,9.49,.13,linen);
  hex(4.91,9.06,.19,ink,8.97);
  hex(5.02,8.38,.07,lapis);
  for (let i=0; i<6; i++) {
    const a=i*PI/3;
    const point=(u,y,r)=>[u*cos(a)+r*sin(a),y,r*cos(a)-u*sin(a)];
    const block=(u,y,r,w,h,d,c)=>box(...point(u,y,r),w,h,d,c,a);
    for (let j=-3;j<=3;j++) {
      block(j*.61,1.64,3.64,.069,2.34,.105,ink);
      if (i!==0) block(j*.61,3.64,4.11,.41,.46,.14,lapis);
    }
    block(0,2.36,3.67,4.18,.092,.12,bronze);
    for (const s of sides) {
      // Each diagonal member connects foundation and roof, not a floating trim.
      beam(...point(s*1.33,.29,3.67),...point(s*2.31,4.2,4.24),.23,stone);
      beam(...point(s*1.51,.29,3.72),...point(s*2.49,4.2,4.29),.11,bronze);
      block(s*1.41,.47,3.74,.45,.4,.39,ink);
      if (i!==0) beam(...point(s*2,3.24,3.95),...point(0,4.1,4.27),.083,gold);
    }
    block(0,4.22,4.35,3.84,.059,.063,'lit');
  }

  // A hex-grid of 19 contiguous inlaid tiles (radius 2), with two teams
  // facing off on opposing corners of the raised playing surface.
  const tileTone=[0x5a87a2,0x416787,0x73ab9a,0x467ba4,0x81b4b9];
  for (let q=-2;q<=2;q++) for (let r=-2;r<=2;r++) {
    const dist=Math.max(Math.abs(q),Math.abs(r),Math.abs(-q-r));
    if (dist>2) continue;
    const x=q*1.303, z=(r+q*.5)*1.505;
    const color=dist===0?gold:tileTone[(q+3+3*(r+2))%5];
    const lift=dist===0?.23:(r===-2?.15:.05);
    cyl(x,5.09+lift/2,z,1.695,.15+lift,ink,1.695,6,PI/6);
    cyl(x,5.185+lift,z,1.61,.08,color,1.57,6,PI/6);
    if (q===0&&r===0) cyl(x,5.24+lift,z,1.15,.05,'lit',1.15,6,PI/6);
    if (Math.abs(q)===2&&r===-q/2) {
      const c=q<0?0xe65c44:linen;
      cyl(x,5.35,z,.93,.18,bronze,.86,10);
      cyl(x,5.56,z,.83,.34,c,.39,10);
      cyl(x,5.75,z,.59,.1,gold,.6,10);
      ball(x,6.07,z,.68,.68,.68,c);
    }
  }
  // Ticket gate, narrow lightbox, paving and flanking team pennants.
  box(0,1.46,3.72,2.28,2.32,.17,ink);
  for (const s of sides) {
    box(s*.51,1.43,3.814,.94,2.08,.054,'glass');
    box(s*.108,1.4,3.86,.049,.64,.066,gold);
    box(s*1.63,1.44,4.04,.122,2.33,.122,ink);
    cyl(s*3.66,.44,2.64,1.47,.46,navy,1.62,6);
    plant(s*3.66,.67,2.64,1.35,4);
    const x=s*4.56;
    cyl(x,.33,1.77,.45,.29,ink,.37,8);
    cyl(x,1.97,1.77,.069,3.16,bronze,.069,8);
    ball(x,3.57,1.77,.18,.18,.18,gold);
    box(x-s*.33,3.39,1.77,.81,.054,.054,gold);
    box(x-s*.37,2.8,1.77,.6,1.14,.044,s<0?0xb5312f:lapis);
    box(x-s*.37,2.86,1.8,.246,.246,.034,linen,0,PI/4);
    box(x-s*.37,2.3,1.8,.602,.062,.03,gold);
  }
  box(0,2.66,3.83,3.85,.21,1.25,navy);
  box(0,2.788,3.83,3.94,.083,1.29,gold);
  box(0,3.58,4.16,3.52,.97,.34,ink);
  sign(0,3.59,4.341,3.39,.81,'HEX GRID',ink,linen);
  for (let j=0;j<3;j++) box(0,.115+j*.063,4.53-j*.28,3.06-j*.12,.126,.34,stone);
}

function studio({box, round, cyl, beam, ball, plant, sign, shadow}) {
  const plum=0x5b2859, berry=0x9d275f, rose=0xdf3975, pink=0xff91b7;
  const cx=-1.47, cz=-.3;
  const drum=(y,d,h,c,top=d)=>cyl(cx,y,cz,d,h,c,top,32);
  shadow(.05,-.31,13,10);
  round(0,.097,.1,10.67,.194,7.96,0xe6ccaf,1.31);
  // Circular studio and connected production wing with loading bay behind.
  drum(.362,6.62,.34,plum);
  drum(1.68,6.42,2.34,'glass');
  drum(2.88,6.95,.22,stone);
  drum(3.07,7.06,.17,rose);
  drum(4.19,6.66,2.1,plum);
  drum(5.31,6.97,.21,rose);
  drum(5.49,7.04,.16,pink);
  drum(5.6,6.77,.09,berry);
  for (let j=0;j<32;j++) {
    const a=j*PI/16;
    if(sin(a)>.56 || Math.abs(j-16)>14)continue;
    const rib=(r,y,w,h,d,c)=>box(cx+sin(a)*r,y,cz+cos(a)*r,w,h,d,c,a);
    rib(3.22,1.65,.082,2.37,.15,ink);
    rib(3.34,4.2,.44,1.91,.143,j%4===1?pink:berry);
    rib(3.46,4.21,.092,1.99,.15,j%4===1?gold:rose);
  }
  // Clerestory tapers into a fluted shallow dome.
  drum(5.85,5.68,.42,'glass');
  drum(6.08,6,.11,gold);
  drum(6.32,5.98,.41,rose,4.51);
  drum(6.65,4.51,.26,berry,2.15);
  drum(6.809,2.2,.088,gold);
  drum(6.883,1.94,.074,'glass');
  for(let i=0;i<16;i++) {
    const a=i*PI/8;
    const p=(r,y)=>[cx+r*sin(a),y,cz+r*cos(a)];
    beam(...p(2.99,6.143),...p(2.24,6.552),.055,pink);
    beam(...p(2.24,6.552),...p(1.08,6.806),.055,pink);
    box(...p(2.842,5.84),.08,.48,.08,stone,a);
  }
  round(2.85,2.59,-.45,4.11,4.76,5.8,plum,.58);
  round(2.85,4.98,-.45,4.37,.24,6.1,stone,.68);
  round(2.85,5.14,-.45,4.17,.14,5.91,rose,.61);
  round(2.85,5.23,-.45,3.88,.06,5.54,ink,.54);
  for (const y of [1.42,3.64]) {
    box(4.91,y,-.49,.12,1.47,4.55,'glass');
    box(2.99,y,2.46,2.94,1.51,.16,'glass');
    box(3.02,y,-3.364,2.92,1.47,.1,ink);
    for(let j=-4;j<=4;j++) {
      box(5.017,y,j*.52-.49,.159,1.73,.094,j%2===0?rose:berry);
      box(3.02,y+j*.163,-3.43,2.82,.098,.097,y<2?0x767985:berry);
    }
    for(let j=-2;j<=2;j++)box(3.03+j*.52,y,2.57,.054,1.57,.114,plum);
  }
  round(2.87,2.55,-.44,4.24,.21,6.05,pink,.59);
  box(3.1,3.69,2.629,2.86,1.08,.162,rose);
  sign(3.1,3.69,2.717,2.74,.92,'ON AIR',0xaa0d45,0xffeed0);
  for(let j=-5;j<=5;j++)box(3.08+j*.25,2.81,2.69,.085,.13+.41*(.5+.5*cos(1.53*j)),.12,j%3?gold:pink);

  // Rooftop broadcast equipment on a triangular braced framework.
  round(3.03,5.48,-1.61,2.38,.52,1.78,0xaebbc0,.17);
  for(const x of [2.48,3.59]) {
    cyl(x,5.78,-1.62,.92,.12,ink,.92,12);
    for(let j=-2;j<=2;j++)box(x+j*.135,5.86,-1.62,.066,.046,.7,0xadbdc4);
  }
  const mast=(i,h)=>[3.12+sin(i*PI*2/3)*(.84-h*.192),5.26+h,1+cos(i*PI*2/3)*(.84-h*.192)];
  for(let i=0;i<3;i++) {
    beam(...mast(i,0),...mast(i,3.05),.11,stone);
    for(let j=0;j<4;j++){
      beam(...mast(i,j*.75),...mast(i+1,j*.75),.079,rose);
      beam(...mast(i,j*.75),...mast(i+1,(j+1)*.75),.067,j%2?pink:stone);
    }
  }
  cyl(3.12,8.34,1,.64,.15,berry,.63,12);
  cyl(3.12,8.65,1,.098,.53,stone,.098,8);
  ball(3.12,8.99,1,.288,.288,.288,'lit');

  // The star is a ten-edge physical marquee, visible from oblique views.
  const star=i=>{
    const a=i*PI/5, r=i%2?.79:1.61;
    return [cx+sin(a)*r,4.47+cos(a)*r,3.254];
  };
  for (const x of [cx-.76,cx+.76])box(x,4.61,2.99,.095,2.83,.33,plum);
  cyl(cx,4.47,3.059,2.42,.31,berry,2.42,32,0,0,PI/2);
  for(let i=0;i<10;i++) {
    const a=star(i),b=star(i+1);
    beam(...a,...b,.155,gold);
    ball(...a,.165,.165,.165,'lit');
    ball(...a.map((v,j)=>(v+b[j])*.5),.102,.102,.102,'lit');
  }
  sign(cx,4.47,3.35,1.88,1.88,'★',null,0xffedab);
  round(cx,2.695,2.88,4.15,.254,1.74,plum,.48);
  round(cx,2.87,2.88,4.22,.16,1.84,rose,.48);
  for(let i=-7;i<=7;i++)ball(cx+.213*i,2.703,3.751,.092,.092,.092,'lit');
  box(cx,1.42,2.85,2.39,2.37,.25,plum);
  for(const s of sides) {
    box(cx+s*.556,1.43,2.99,.989,2.19,.065,'glass');
    box(cx+s*.104,1.29,3.067,.051,.61,.089,gold);
    cyl(cx+s*1.55,1.4,3.25,.153,2.41,bronze,.143,12);
    cyl(cx+s*1.55,.33,3.25,.31,.3,plum,.26,12);
    const x=s<0?-4.33:4.16;
    round(x,.38,2.948,1.48,.388,.93,berry,.17);
    plant(x,.57,2.948,1.29,4);
  }
  for(let i=0;i<3;i++)box(cx+i*.18,.099+i*.04,4.18-i*.26,3.14,.085,.33,stone);
}

export function east(kit,id) {
  if(id==='hex-grid') arena(kit);
  else if(id==='variety') studio(kit);
}
