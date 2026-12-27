// Borrowed Dawn. The east gate opens south onto the path at z = 11.
// All solid details, including the face marks, share two material batches.
export function fortress({box, round, cyl, beam, ball, plant, shadow}) {
  const {sin,cos,PI}=Math;
  const sides=[-1,1];
  const shale=0x536080, stone=0x95a3ba, cap=0xe5d4b5, deep=0x202d4c;
  const slate=0x154867, teal=0x287b90, gold=0xf0ae3a, copper=0xad572c;
  const wine=0x92203f, scarlet=0xe4383c, wood=0x88422e, bone=0xffefc7;

  shadow(0,0,9.3,9.65);
  round(0,.125,0,7.54,.25,7.47,shale,.83);
  round(0,.28,0,7.37,.12,7.32,cap,.82);
  round(0,.37,0,7.14,.08,7.09,deep,.81);

  // Integrated curtain wall, with a raised walk behind paired merlons.
  for (let i=0;i<4;i++) {
    const a=i*PI/2;
    const block=(u,y,r,w,h,d,c)=>box(u*cos(a)+r*sin(a),y,r*cos(a)-u*sin(a),w,h,d,c,a);
    block(0,1.32,2.61,5.4,1.97,.69,stone);
    block(0,.58,2.61,5.5,.37,.88,shale);
    block(0,2.14,2.61,5.4,.19,.8,shale);
    block(0,2.35,2.61,5.4,.24,.93,cap);
    for (let j=-2;j<=2;j++) {
      if (i===0 && Math.abs(j)<2) continue;
      block(j*.78,2.69,2.83,.48,.5,.45,stone);
      block(j*.78,2.97,2.83,.54,.12,.49,cap);
      if (i && j%2) {
        block(j*.78,1.48,2.97,.31,.9,.08,shale);
        block(j*.78,1.52,3.02,.15,.7,.03,'lit');
      }
    }
  }

  // Octagonal corner towers. The shorter pair guard the gate and support
  // signal braziers. The far pair carry the pennants above tiled spires.
  function fire(x,y,z) {
    cyl(x,y+.15,z,.46,.34,deep,.73,8);
    cyl(x,y+.32,z,.79,.13,gold,.79,8);
    ball(x,y+.58,z,.59,.63,.59,0xff5f16);
    cyl(x,y+.92,z,.52,.6,0xff8f13,.035,7,0,-.18);
    ball(x,y+.64,z+.19,.4,.48,.34,'lit');
    cyl(x-.08,y+.86,z+.17,.27,.49,'lit',.025,6,0,.22);
  }
  for (const s of sides) for (const dir of sides) {
    const x=s*2.58,z=dir*2.55, front=dir>0;
    const eave=front?3.35:4.74;
    const ring=(y,d,h,c,top=d)=>cyl(x,y,z,d,h,c,top,8,PI/8);
    ring(.68,2.21,.67,deep,1.89);
    ring(.98,2.01,.16,cap);
    ring((eave+1)/2,1.87,eave-1,shale);
    ring(eave-1.39,1.93,.105,stone);
    for(let i=0;i<8;i++) {
      const a=i*PI/4;
      const piece=(y,r,w,h,d,c)=>box(x+r*sin(a),y,z+r*cos(a),w,h,d,c,a);
      piece(eave-.78,.87,.39,1.01,.07,deep);
      piece(eave-.75,.912,.21,.71,.025,'lit');
      piece(eave-1.27,.917,.45,.085,.14,cap);
      if(front) {
        piece(eave+.43,.89,.41,.51,.38,stone);
        piece(eave+.7,.89,.47,.105,.435,cap);
      }
    }
    ring(eave-.09,1.93,.34,stone,2.26);
    ring(eave+.11,2.3,.15,cap);
    if(front) {
      ring(eave+.22,1.42,.1,deep);
      fire(x,eave+.27,z);
    } else {
      ring(eave+.27,2.31,.2,slate);
      ring(eave+.36,2.26,.085,gold);
      ring(eave+.77,2.24,.77,teal,1.19);
      ring(eave+1.52,1.42,1.02,slate,.19);
      ring(eave+1.06,1.48,.08,deep);
      ring(eave+2.06,.33,.22,gold,.14);
      ring(eave+2.67,.068,1.24,deep);
      ball(x,eave+3.32,z,.21,.21,.21,gold);
      // Both pennants point downwind, with a notched tail.
      for(let j=0;j<8;j++) {
        const f=j/7,dy=.085*sin(2*PI*f),depth=.09*sin(PI*f);
        const gap=Math.max(0,f-.55)*.4;
        for(const half of sides) {
          const h=.355-gap;
          box(x+.079+j*.155,eave+2.8+dy+half*(h/2+gap),z+depth,.17,h,.075,j<3?wine:scarlet);
        }
      }
    }
  }

  // Recessed oak gate with a stone arch, gold bands and an illuminated fanlight.
  box(0,1.71,2.91,2.84,2.63,.52,shale);
  box(0,1.04,3.195,1.85,1.33,.13,deep);
  cyl(0,1.66,3.19,1.85,.16,deep,1.85,24,0,0,PI/2);
  cyl(0,1.66,3.28,1.56,.035,'lit',1.56,24,0,0,PI/2);
  for(let n=-2;n<=2;n++){
    const a=n*.51;
    beam(0,1.58,3.32,.8*sin(a),1.66+.8*cos(a),3.32,.059,deep);
  }
  for(let k=0;k<11;k++) {
    const a=PI*(k-5)/11;
    box(1.054*sin(a),1.66+1.054*cos(a),3.26,.276,k===5?.43:.304,.32,k===5?gold:cap,0,-a);
  }
  for (const s of sides) {
    for(let k=0;k<4;k++)box(1.05*s,.56+k*.32,3.26,.32,.303,.31,cap);
    for(let k=0;k<4;k++)box((k+.5)*.19*s,1.06,3.3,.177,1.35,.11,wood);
    for(const y of [.65,1.55])box(.39*s,y,3.36,.71,.091,.067,copper);
    ball(.168*s,1.06,3.4,.144,.144,.1,gold);
    for(let j=0;j<3;j++)plant(s*(1.96+.5*j),.32,3.39,.62,4);
  }
  box(0,1.78,3.36,1.7,.11,.093,deep);
  box(0,3.01,2.93,3.07,.22,.94,cap);
  for(let k=-2;k<=2;k++)box(k*.61,3.31,3.18,.38,.42,.42,stone);
  for(let k=0;k<4;k++) {
    const z=4.71-.346*k,y=.108+.088*k;
    box(0,y,z,2.96-k*.17,.144,.37,cap);
    box(0,y+.082,z,1.19,.026,.36,wine);
  }

  // Central keep rises out of the courtyard. A die replaces the crown.
  const cz=-.44;
  round(0,2.76,cz,3.54,4.85,3.62,deep,.25);
  for(let i=0;i<4;i++) {
    const a=i*PI/2;
    const panel=(x,y,r,w,h,d,c)=>box(x*cos(a)+r*sin(a),y,cz+r*cos(a)-x*sin(a),w,h,d,c,a);
    for(const s of sides) {
      panel(1.54*s,3.4,1.73,.25,3.52,.31,stone);
      panel(s*1.02,4.27,1.8,.61,1.31,.15,shale);
      panel(s*1.02,4.28,1.903,.352,1.08,.061,'lit');
      panel(s*1.02,4.33,1.944,.05,1.1,.05,deep);
    }
    panel(0,4.14,1.844,1.04,1.97,.112,wine);
    panel(0,4.18,1.901,.849,1.83,.054,scarlet);
    panel(0,3.37,1.926,.9,.074,.042,gold);
    const r=1.95;
    box(r*sin(a),4.31,cz+r*cos(a),.52,.52,.045,bone,a,PI/4);
  }
  round(0,5.1,cz,3.86,.19,3.94,gold,.21);
  round(0,5.3,cz,4.07,.28,4.08,shale,.32);
  round(0,5.5,cz,4.18,.146,4.2,cap,.4);
  cyl(0,5.65,cz,3.57,.26,deep,3.32,12);
  cyl(0,5.83,cz,3.18,.13,gold,3.21,12);
  const yaw=PI/6;
  round(0,7.02,cz,2.31,2.28,2.31,bone,.195,yaw);
  const pips=[
    [[-.52,-.52],[0,0],[.52,.52]], [[0,0]],
    [[-.52,-.52],[.52,.52],[.52,-.52],[-.52,.52]],
    [[-.52,-.59],[.52,-.59],[-.52,0],[.52,0],[-.52,.59],[.52,.59]]
  ];
  for(let i=0;i<4;i++) {
    const a=yaw+i*PI/2;
    for(const [u,v] of pips[i]) {
      cyl(u*cos(a)+1.16*sin(a),7.02+v,cz+1.16*cos(a)-u*sin(a),.374,.03,i===1?scarlet:deep,.374,10,a,0,PI/2);
    }
  }
  for(const [u,v] of [...pips[2],[0,0]]) {
    cyl(u*cos(yaw)+v*sin(yaw),8.167,cz+v*cos(yaw)-u*sin(yaw),.384,.036,deep,.384,10);
  }
}
