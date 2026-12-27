import * as T from '../../../public/portfolio-city/vendor/three.module.js';
import world from './world.json';

export const lots=world.solids.filter(s=>s.kind==='house').map(s=>({
  id:s.name,x:(s.x+s.X)/2,z:(s.z+s.Z)/2,w:s.X-s.x,d:s.Z-s.z,h:s.top
}));
export const reserves=[[-38,6],[-38,22],[36,23]];
const stone=0xffedc9, gold=0xffbf44, dark=0x293955, glass=0x387797, mint=0x7bd1ce;
export function build(scene,art=null){
  const district=art?.district;
  let seed=328;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  const shapes={tuft:new T.PlaneGeometry().rotateX(-Math.PI/2),box:new T.BoxGeometry(),ball:new T.DodecahedronGeometry(.5,0),round:new T.CylinderGeometry(.5,.5,1,24),cone:new T.CylinderGeometry(.1,.5,1,8),dome:new T.SphereGeometry(.5,18,9,0,Math.PI*2,0,Math.PI/2)};
  const batches=new Map(), dummy=new T.Object3D(), tint=new T.Color();
  const mat=new T.MeshStandardMaterial({roughness:.94,flatShading:true});
  function part(kind,x,y,z,w,h,d,c,ry=0,rz=0,rx=0,shadow=true){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    const key=kind+Number(shadow);
    if(!batches.has(key))batches.set(key,{kind,shadow,parts:[]});
    batches.get(key).parts.push([dummy.matrix.clone(),c]);
  }
  const box=(...args)=>part('box',...args), disc=(x,y,z,w,h,c)=>part('round',x,y,z,w,h,w,c);
  function beam(x,z,X,Z,width,y,thick,c,cast=false){
    part('box',(x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z)+.03,thick,width,c,-Math.atan2(Z-z,X-x),0,0,cast);
  }
  function road(points,width=2.3){
    points.forEach(([x,z],i)=>{
      part('round',x,.026,z,width,.045,width,art?0xd4cabb:0xf7d4a3,0,0,0,false);
      if(!i)return;
      const [a,b]=points[i-1];beam(a,b,x,z,width,.026,.045,art?0xd4cabb:0xf7d4a3);
      const n=Math.floor(Math.hypot(a-x,b-z)/1.35);
      for(let j=1;j<n;j++){
        const f=j/n;box(a+(x-a)*f,.055,b+(z-b)*f,width,.012,.032,art?0xaa9b89:0xd6a477,Math.atan2(x-a,z-b),0,0,false);
      }
    });
  }
  const banks=world.floors.filter(f=>f.name[0]==='W');
  const mid=z=>banks[Math.max(0,Math.min(59,Math.floor((z+60)/2)))].X+2.8;
  // Continuous sloping banks interpolated across the collision strips.
  for(const side of [-1,1]){
    const positions=[],idx=[];
    for(let z=-156;z<=156;z+=2){
      const x=mid(z)+side*2.8;
      positions.push(side*156,0,z,x,0,z,x,-1.25,z);
      if(z===156)continue;
      const i=positions.length/3-3;
      idx.push(i,i+1,i+3,i+3,i+1,i+4,i+1,i+2,i+4,i+4,i+2,i+5);
      const X=mid(z+2)+side*2.8;
      if(art)continue;
      beam(x,z,X,z+2,.45,-.42,.91,0xb49780);
      beam(x,z,X,z+2,.58,.04,.13,0xffe3be);
      beam(x+side*.95,z,X+side*.95,z+2,1.25,.012,.02,0xeccc99);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(idx);
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0x88bf78,side:T.DoubleSide,flatShading:true}));mesh.receiveShadow=true;scene.add(mesh);if(art)art.lawn(mesh);
  }
  if(!art){box(0,-.77,0,312,.1,312,0x28b7c4,0,0,0,false);
  for(let i=0;i<270;i++){const z=rnd()*110-55;box(mid(z)+(rnd()-.5)*4.9,-.71,z,.12+rnd()*.69,.014,.045,i%3?0x86e3dd:0x178fba,0,0,0,false)}
  }else art.dress({scene,mid,box,part,disc,beam,shapes});
  for(const f of world.floors.filter(f=>f.type==='bridge')){
    const z=(f.z+f.Z)/2,x=mid(z);
    if(art)continue;
    box(5,.025,z,16,.23,3.1,0xf2cea2);
    for(let k=-4;k<=4;k++)box(x+k,.15,z,.945,.03,3,0xffe1ba);
    for(const dz of [-1.45,1.45]){
      box(x,.85,z+dz,8.8,.18,.22,0xb26749);
      for(let k=-4;k<=4;k+=2){box(x+k,.52,z+dz,.32,1.09,.32,stone);box(x+k,1.12,z+dz,.45,.18,.45,0x475063)}
    }
  }
  const ring=Array.from({length:49},(_,i)=>[-6+10*Math.cos(i*Math.PI/24),2+10*Math.sin(i*Math.PI/24)]);
  if(!art)road(ring,2.6);
  for(const way of [
    [[-35,-22],[-35,-18],[-30,-13],[-19,-13],[-14,-9],[-12,-6]],
    [[-16,-26],[-16,-22],[-19,-13]],[[-24,0],[-24,2],[-16,2]],
    [[-38,1],[-24,2]],[[-38,11],[-31,11],[-26,10],[-13,9]],
    [[-21,25],[-21,27],[-30,27],[-30,11]],[[-21,27],[-14,27],[-10,22],[-3,22]],
    [[-10,22],[-10,11]],[[-6,-8],[-3,-7]],[[0,10],[-3,8]],
    [[13,-7],[17,-7],[27,-7],[34,-12]],[[34,-12],[41,-10],[41,0]],
    [[13,8],[21,8],[30,6],[30,4]],[[30,6],[30,11],[42,11]],
    [[21,8],[25,13],[26,21],[26,28],[18,30],[9,28],[9,22]],
    [[26,28],[36,29]],[[26,21],[30,16],[42,15]],[[17,25],[17,29]],
  ])road(way);
  if(district){
    for(const path of [ [[-38,11],[-38,14],[-32,14],[-32,26],[-38,26]],[[36,29],[36,26]],[[40.3,11],[40.3,9.5]],[[42,11],[45,11],[45,-23],[39,-23],[34,-21],[31,-23],[31,-30],[38,-28]],[[25,-24],[31,-23]], [[-45,-38],[-45,30],[-35,30]], [[-45,-38],[-16,-38],[-11,-34],[-11,-23],[-16,-22]], [[-45,-19],[-35,-18]], [[-45,1],[-38,1]], [[-45,11],[-38,11]], [[-45,26],[-38,26]], [[42,-23],[42,-36],[20,-36],[17,-31],[14,-31]], [[45,11],[46,29],[36,29]], [[-39,-6],[-39,1]],[[-35,29],[-35,26]], [[-27,-13],[-27,-10],[-24,-10]],[[27,-7],[27,-4],[30,-4]] ])road(path,1.68);
  }
  function tree(x,z,s,pink=false){
    if(district&&((z>=27&&z<39&&((x>10&&x<23)||(x< -15&&x> -28)))||Math.abs(x)>49&&Math.abs(x)<57||Math.abs(z+44)<3||Math.abs(z-40)<3))return;
    if(art&&(!pink||district)){art.tree(x,z,s);return}
    const colors=pink?[0xa84b67,0xe87794,0xff9fb4,0xffccca]:rnd()>.5?[0x205444,0x368656,0x67ad54,0xa9d859]:[0x19554a,0x2a8a66,0x59b373,0x94d867];
    box(x,1.2*s,z,.44*s,2.4*s,.44*s,0x89533a);
    for(const dir of [-1,1])box(x+dir*.38*s,1.6*s,z,.24*s,1.5*s,.24*s,0x73452d,0,-dir*.66);
    for(let i=0;i<10;i++){
      const a=i*2.4,r=i<7?1.08:.55;
      part('ball',x+Math.cos(a)*s*r,(2.12+i*.157)*s,z+Math.sin(a)*s*r,2.24*s,2.05*s,2.05*s,colors[Math.floor(i/2.6)],a);
    }
  }
  tree(-6,2,2.05);
  for(const [x,z] of [[-31,18],[-29,23],[-14,19],[-15,24],[-25,28],[9,17],[25,15],[29,25],[-18,6],[-19,-5],[-34,-4],[-10,-13],[13,-3],[21,4],[38,-5],[25,-14],[25,-21],[42,-13],[-26,-25],[-44,-22],[-23,-31],[-8,-30],[-38,-10],[-12,15],[-4,16],[0,-14],[-44,13],[45,17]])tree(x,z,.93+rnd()*.5,x<-13&&z>12);
  for(let i=0;i<440;i++){
    const x=rnd()*146-73,z=rnd()*100-50;
    if((Math.abs(x)<47&&z>-38&&z<34)||Math.abs(x-mid(z))<5||Math.abs(z+21+x*.19)<3)continue;
    if(i%5||district)tree(x,z,.7+rnd()*.75);else{
      box(x,1.55,z,4,3.1,3.5,stone);part('cone',x,3.8,z,5,2.2,5,i%2?0xd37952:0x487b87);box(x,1,z+1.77,1,2,.1,dark)
    }
  }
  for(let i=0;!art&&i<6900;i++){
    const x=rnd()*122-61,z=rnd()*85-42;
    if(Math.abs(x-mid(z))<4)continue;
    part('tuft',x,.015,z,.13+rnd()*.27,1,.16,i%3?0x91c361:0xc5dd74,0,0,0,false);
  }
  function hedge(x,z,w,pink=false){
    box(x,.24,z,w,.5,.65,0x37845a);
    for(let k=.25;k<w;k+=.43){
      part('ball',x-w/2+k,.6,z,.72,.6,.71,0x78b846);
      if(pink)part('ball',x-w/2+k,.91,z,.32,.31,.31,k%2<1?0xff819a:0xffecad);
    }
  }
  for(const [x,z] of district?[]:reserves){
    box(x,.025,z,10,.035,7,0xb4d871,0,0,0,false);
    hedge(x,z-3.4,10,true);for(const a of [-1,1]){
      hedge(x+a*3.3,z+3.45,3.4,true);box(x+a*5,.32,z,.6,.64,7,0x61a850);
    }
    for(const a of [0,Math.PI/2])box(x,.06,z,1.9,.02,.36,0xfff4bc,a,0,0,false);
  }
  for(let i=0;!art&&i<32;i++){
    const a=i*Math.PI/16,x=-6+8*Math.cos(a),z=2+8*Math.sin(a);
    if(i%8<5)for(let k=0;k<6;k++)part('ball',x+rnd()-.5,.22,z+rnd()-.5,.42,.38,.45,[0xffefa4,0xffffff,0xff7991][k%3]);
    if(i%4===0){disc(x,1.24,z,.12,2.5,dark);disc(x,.19,z,.37,.38,dark);part('ball',x,2.65,z,.56,.74,.56,0xffea9a);part('cone',x,3.12,z,.71,.4,.71,dark)}
  }
  for(const x of art?[]:[-10,-3]){
    for(const k of [-1,1])box(x+k,.35,6,.2,.7,.61,dark);
    for(const y of [.7,1,1.32])box(x,y,6,2.7,.18,y===.7?.9:.18,0xd88442);
  }
  // Individual, independently pickable building volumes.
  const hit=[];
  for(const [i,{id,x,z,w,d,h}] of lots.entries()){
    if(district)district.venue(lots[i]);
    else if(!art||id!=="visual-novel"){
    const accent=[0x087b98,0x176668,0xce6541,0xc74037,0x334d81,0x933b9a,0x885daf,0x0b655a,0x154867][i];
    const facade=[0x73cbd0,0x9bc2b8,0xffd390,0xff8057,0x8faadb,0xfd98af,0xd9adee,0xffdf9c,0x95a3ba][i];
    const front=z+d/2, crown=i===6||i===7;
    const b=(a,y,t,W,H,D,c,ang=0)=>box(x+a,y,z+t,W,H,D,c,ang);
    b(0,.09,0,w+2,.17,d+2,0xe2ad87);b(0,.21,0,w+1.65,.1,d+1.65,stone);
    for(const a of [-1,1])hedge(x+a*(w/2-.65),front+.67,2.4,true);
    b(0,h*.41,0,w,h*.82,d,facade);
    b(0,.55,0,w+.25,.62,d+.25,accent);
    for(const y of [h*.81,h*.86])b(0,y,0,w+.54,.31,d+.57,y>h*.82?accent:stone);
    b(0,h*.88,0,w-.35,.26,d-.4,accent);
    for(const a of [-1,1]){
      for(let j=0;j<3;j++){
        b(a*(w/2+.04),h*.44,(j-1)*d/3.4,.14,h*.49,d/4.5,glass);
        b(a*(w/2+.12),h*.4,(j-1)*d/3.4,.12,.18,d/4,stone);
      }
      b(a*(w/2-.25),h*.42,d/2,.52,h*.81,.53,stone);
    }
    const count=w>=10?7:5;
    for(let j=0;j<count;j++){
      const a=(j-(count-1)/2)*(w-1.4)/count;
      const width=(w-1.4)/count-.2;
      b(a,h*.45,d/2+.06,width,h*.56,.14,dark);
      b(a,h*.46,d/2+.15,width-.15,h*.49,.08,crown?0xffbc55:glass);
      b(a-.19,h*.51,d/2+.2,.11,h*.36,.04,crown?0xffedaf:mint);
      b(a,h*.43,d/2+.24,width,.16,.12,stone);
    }
    b(0,1.5,d/2+.23,2.75,2.8,.55,accent);
    for(const a of [-.56,.56])b(a,1.45,d/2+.53,.96,2.35,.1,0x28475b);
    b(0,2.98,d/2+.84,4.15,.35,1.76,i===7?0xe34a39:accent);
    b(0,2.8,d/2+1.72,4.18,.14,.1,gold);
    if(i===1){
      b(.5,h*.95,0,w*.73,1.7,d*.8,glass);
      for(let j=0;j<5;j++)b(-2.1+j,3.1+j*.37,d/2+.39,.42,2.8+j*.7,.4,mint);
    }else if(i===4){
      part('round',x,h*.98,z,8,1.15,7,stone);
      const hex=new T.CylinderGeometry(3.5,3.75,.58,6);const m=new T.Mesh(hex,new T.MeshStandardMaterial({color:gold}));m.position.set(x,h*1.1,z);m.castShadow=true;scene.add(m);
    }else if(crown){
      for(const a of [-1,1]){
        part('round',x+a*w*.39,h*.39,z+.8,w*.32,h*.76,d*.93,facade);
        part('round',x+a*w*.39,h*.78,z+.8,w*.35,.43,d,accent);
        part('dome',x+a*w*.39,h*.79,z+.8,w*.33,2.55,d*.94,accent);
        for(const off of [-.7,0,.7])b(a*w*.39+off,h*.43,d*.54,.24,h*.61,.46,i===7?gold:stone);
      }
      part('dome',x,h*.89,z,w*.71,h*.65,d*.95,i===6?0x72bddb:accent);
      for(let j=-3;j<=3;j++)b(j*.61,h*.91,d/2+.24,.49,4-Math.abs(j)*.65,.59,i===7?gold:0xffc0df);
    }else if(i===3||i===5){
      for(let j=-3;j<=3;j++)b(j*.86,h*.79,d/2,.77,5-Math.abs(j)*.95,.88,j%2?gold:accent);
      for(let j=-5;j<=5;j++)b(j*.56,3.51,d/2+.57,.28,.25,.39,0xffec92);
    }else{
      b(0,h*.97,-.3,w*.68,1.05,d*.65,stone);b(0,h*1.06,-.3,w*.72,.3,d*.7,accent);
      for(let j=-4;j<=4;j++)b(j*.67,3.34,d/2+.68,.67,.35,1.58,j%2?stone:accent);
    }
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    const ct=canvas.getContext('2d');ct.fillStyle='#fff4d7';ct.beginPath();ct.arc(64,64,62,0,Math.PI*2);ct.fill();
    ct.fillStyle='#'+accent.toString(16).padStart(6,'0');ct.beginPath();ct.arc(64,64,55,0,Math.PI*2);ct.fill();
    ct.fillStyle='#fff2ba';ct.font='bold 77px "Segoe UI Symbol",sans-serif';ct.textAlign='center';ct.textBaseline='middle';
    ct.fillText(['♫','↗','▤','▶','⬡','★','✿','♦','⚄'][i],64,66);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(2.65,2.65),new T.MeshBasicMaterial({map:tex,alphaTest:.4}));
    sign.position.set(x,h*.84,front+.85);scene.add(sign);
    }
    const target=new T.Mesh(new T.BoxGeometry(w+.5,h*1.09,d+.6),new T.MeshBasicMaterial({visible:false}));
    target.position.set(x,h*.54,z);target.name=id;scene.add(target);hit.push(target);
  }
  for(const [x,z] of district?[]:[[17,29],[-21,29]]){
    disc(x,.19,z,4.9,.39,stone);disc(x,.43,z,4.42,.14,0x30c7c8);disc(x,1,z,.56,1,stone);disc(x,1.6,z,2.2,.25,stone);disc(x,1.74,z,1.91,.12,0x72dcdd);part('ball',x,2.1,z,.72,.72,.72,gold);
  }
  // North viaduct: one local frame for sleepers, rails, station and train.
  const slope=-.19,angle=-Math.atan(slope);
  for(const v of [-1,1])beam(-150,-21-150*slope+v*.72,150,-21+150*slope+v*.72,.13,4.3,.18,0x4b4450,true);
  beam(-150,-21-150*slope,150,-21+150*slope,3.6,3.65,.83,0xbe8d72,true);
  for(const v of [-1,1])beam(-150,-21-150*slope+v*1.72,150,-21+150*slope+v*1.72,.22,4.08,.24,stone,true);
  for(let x=-150;x<=150;x+=1)box(x,4.12,-21+slope*x,.33,.17,2.36,0x745449,angle);
  for(let x=-145;x<=145;x+=7){
    if(Math.abs(x-mid(-21+slope*x))<4)continue;
    box(x,1.7,-21+slope*x,1.36,3.5,2.62,0xecc69a,angle);
    box(x,2.96,-21+slope*x,2.42,.75,3.01,stone,angle);
    box(x,.4,-21+slope*x,1.98,.8,3.12,0xb28265,angle);
  }
  if(!district){box(20,4.16,-27.8,13,.71,3.2,stone,angle);
  box(20,7.64,-27.8,13.5,.42,3.8,0x326571,angle);
  for(const x of [15,20,25])box(x,3.8,-27.8+slope*(x-20),.42,7.6,.42,dark);}
  if(district)district.finish(reserves);
  for(const {kind,shadow,parts} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[kind],mat,parts.length);
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.setHex(c))});
    mesh.castShadow=shadow;mesh.receiveShadow=true;scene.add(mesh);
  }
  const train=new T.Group();scene.add(train);train.rotation.y=angle;
  function car(x,y,z,w,h,d,c){
    const mesh=new T.Mesh(shapes.box,new T.MeshStandardMaterial({color:c}));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);train.add(mesh);return mesh;
  }
  if(district)district.train(train);
  else {car(0,1.59,0,9.6,2.63,2.43,0x05615a);car(0,1.95,0,9.7,1.72,2.48,stone);car(0,2.98,0,9.9,.32,2.66,0x30485e);car(0,3.24,0,8,.19,1.97,0xb8cec8);
  for(const z of [-1.27,1.27]){
    for(let i=-4;i<=4;i++)car(i,2.01,z,.83,1.23,.07,0x27546a);
    car(0,.85,z,9.65,.2,.07,gold);
    for(const x of [-3.4,3.4])car(x,.29,z*.72,1.8,.58,.47,dark);
  }
  for(const a of [-1,1]){
    car(a*4.88,2,0,.11,1.2,2,0x295269);
    for(const v of [-.81,.81])car(a*4.85,.8,v,.18,.3,.29,0xffdf6a)
  }
  }
  const ease=u=>u*u*(3-2*u);
  return {hit,train,move(t){
    const phase=(t+5)%36,dir=phase<18?1:-1,u=phase%18;
    const stopped=u>=8&&u<11;
    const x=u<8?20+(-dir*70-20)*(1-ease(u/8)):stopped?20:20+(dir*70-20)*ease((u-11)/7);
    district?.animate(t);
    train.position.set(x,4.39,-21+slope*x);
    return stopped;
  }};
}
