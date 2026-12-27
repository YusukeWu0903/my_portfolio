import {load as base} from '../promenade/details.js';
import {architecture} from './architecture.js';
import {grove} from './foliage.js';
import {west} from './west.js';
import {east} from './east.js';
import {fortress} from './fortress.js';
import {south} from './south.js';


const green=0x165555,dark=0x234153,sand=0xf8e6c8,gold=0xf1b947,wood=0xac6140,stone=0xc9bbac;
const signs=[-1,1];
const rot=Math.atan(.19);

function station({round,beam,box,sign,cyl}){
  round(0,4.14,0,14,.7,3.32,sand,.37);
  for(let j=-5;j<=5;j++)box(j,4.51,1.04,.91,.04,.24,gold);
  for(const x of [-6,-3,0,3,6]){
    box(x,3.75,-.05,.24,7.5,.24,dark);
    for(const s of signs)beam(x,6.55,0,x,7.49,s*1.52,.135,green);
    box(x,7.5,0,.15,.15,4.04,sand);
    box(x,1.8,0,.7,3.6,.7,stone);
  }
  for(const s of signs){
    box(0,7.69,s*1.04,14.6,.15,2.13,green,0,0,s*.117);
    for(let x=-7;x<=7;x++)box(x,7.79,s*1.04,.046,.06,2.11,0x63aca6,0,0,s*.117);
    box(0,7.49,s*2.1,14.6,.15,.1,gold);
    for(const x of [-4.5,4.5])box(x,5.76,-1.25,2.9,2.5,.085,'glass');
    for(const y of [4.75,5.26,5.67])box(0,y,-1.55,13.9,.08,.08,dark);
  }
  for(const x of [-4.5,4.5]){
    box(x,4.96,0,2.25,.17,.71,wood);
    for(const s of signs)box(x+s*.77,4.71,0,.12,.48,.41,dark);
  }
  box(0,7.66,1.93,4.3,.83,.44,sand);
  sign(0,7.66,2.16,4.04,.66,'河 岸 公 園   01',green,sand);
  cyl(-5.85,7.33,2.09,.98,.17,dark,.98,24,0,0,Math.PI/2);
  cyl(-5.85,7.33,2.19,.82,.05,'lit',.82,24,0,0,Math.PI/2);
  beam(-5.85,7.33,2.24,-5.85,7.66,2.24,.047,dark);
  beam(-5.85,7.33,2.24,-5.62,7.27,2.24,.047,dark);
  // Steps down to the north promenade.
  for(let j=0;j<19;j++)box(7.12+j*.34,4.21-j*.23,-.12,.36,.31,2.24,stone);
  for(const s of signs)for(const y of [4.05,5.22])beam(6.94,y,s*1.09-.12,13.32,y-4.2,s*1.09-.12,.1,dark);
}

function tram({round,box,cyl,beam}){
  round(0,1.63,0,9.68,2.58,2.5,green,.48);
  round(0,2.01,0,9.74,1.72,2.55,sand,.52);
  round(0,3,0,9.91,.31,2.72,0x3e5663,.51);
  round(0,3.26,0,6.38,.26,2.02,0xb1c0c2,.17);
  for(const s of signs){
    for(let i=-4;i<=4;i++){
      const door=Math.abs(i)===3;
      box(i,door?1.61:2.05,s*1.285,.94,door?2.3:1.31,.04,door?0xda7239:dark);
      box(i,2.05,s*1.311,.79,1.15,.03,'glass');
      if(door)box(i,1.55,s*1.339,.067,2.08,.03,green);
    }
    box(0,.79,s*1.26,8.73,.11,.07,gold);
    for(const x of [-3.4,3.4])cyl(x,.32,s*.76,.64,.35,dark,.64,16,0,0,Math.PI/2);
    box(s*4.89,2,0,.07,1.32,1.9,dark);
    box(s*4.931,2,0,.05,1.21,1.67,'glass');
    for(const z of [-.77,.77])box(s*4.87,.86,z,.11,.32,.36,'lit');
    beam(0,3.42,s*.5,1.05,4.05,s*.5,.072,dark);
    beam(1.05,4.05,s*.5,-.56,4.5,s*.5,.072,dark);
  }
  box(-.56,4.5,0,.12,.11,1.55,dark);
}

function square({cyl,box,ball,plant,shadow},id){
  const pink=id==='rose',tint=pink?0xcc7381:green;
  shadow(0,0,7,6);
  cyl(0,.072,0,7.55,.09,0xcdac88,7.55,48);
  cyl(0,.13,0,7.13,.06,0xefe1c9,7.13,48);
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16;
    box(Math.cos(a)*3.2,.17,Math.sin(a)*3.2,.5,.02,.28,j%2?0xe0c7aa:tint,-a);
  }
  cyl(0,.28,0,4.25,.41,stone,4.6,36);
  cyl(0,.51,0,4.76,.16,sand,4.76,36);
  cyl(0,.6,0,4.24,.07,0x28acb7,4.24,36);
  cyl(0,1.01,0,.93,.84,tint,.44);
  cyl(0,1.49,0,1.04,.5,sand,2.02);
  cyl(0,1.75,0,1.91,.05,0x4abec2);
  ball(0,2.04,0,.61,.67,.61,gold);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    for(let j=0;j<=5;j++){
      const u=j/5,r=.95+.68*u;
      ball(r*Math.cos(a),1.78-1.1*u*u,r*Math.sin(a),.112,.11+u*.34,.112,0xa0edea)
    }
  }
  for(const s of signs){
    box(4.38*s,.42,0,.62,.8,3.86,tint);
    for(let j=-2;j<=2;j++)plant(4.38*s,.71,j*.73,1.01,4);
  }
}

function garden({box,plant,beam,shadow},id){
  // Temporary community gardens occupy the unassigned plots.
  const seed=Number(id);
  for(const s of signs){
    box(s*4.66,.19,0,.26,.35,6.6,wood);
    box(s*3.28,.19,3.22,2.78,.34,.26,wood);
    for(let i=-3;i<=3;i++)plant(s*4.64,.14,i,1.03,4)
  }
  box(0,.2,-3.26,9.5,.38,.26,wood);
  for(let j=-4;j<=4;j++)plant(j,.17,-3.21,1.27,4);
  for(const x of [-2.68,2.68]){
    for(const z of [-1.35,1.3]){
      shadow(x,z,3.47,2.63);
      box(x,.22,z,2.68,.42,1.7,0xb7784d);
      box(x,.45,z,2.45,.07,1.48,0x664b39);
      for(let i=-1;i<=1;i++){
        plant(x+i*.74,.47,z+.25,.88,4);
        for(let k=-2;k<=2;k++)box(x+i*.72+.14*k,.94+.08*(i+k%2),z-.19,.144,.18,.2,[0xff9d8e,0xffd76b,0xd3bbff,0xfff2ea][seed]);
      }
    }
  }
  for(let i=-2;i<=2;i++)box(0,.048,i*1.25,1.38,.071,.91,stone);
  for(const s of signs)box(s*.86,1.24,-2.52,.11,2.46,.11,green);
  for(let j=0;j<5;j++)beam(-1.07,2.45,-3+j*.28,1.07,2.45,-3+j*.28,.104,wood)
}

function commons({box,round,beam,plant,cyl,shadow}){
  // Cut-stone edging, sheltered seating and small timber kiosks along the paths.
  for(const [x,z] of [[-32,-11],[-20,-10],[-30,3.7],[28,-5.4],[35,-9.17],[28,16],[15,10],[-27,12.8],[-8,24],[37,13]]){
    shadow(x,z,4.24,1.78);
    for(const s of signs){
      box(x+s*.95,.34,z,.17,.66,.72,dark);
      box(x+s*.95,.88,z-.34,.12,1.07,.14,green);
    }
    for(const y of [1,1.29])box(x,y,z-.42,2.74,.19,.1,wood);
    for(let j=-1;j<=1;j++)box(x,.69,z+.246*j,2.74,.11,.22,wood);
    plant(x+1.94,.13,z,1.09,4)
  }
  for(const [x,z] of [[-41,-20],[-30,-20],[-21,-24],[-11,-23],[-27,-11],[-36,-1],[-22,4],[-32,10],[-32,26],[-15,28],[-7,20],[8,24],[23,29],[28,20],[25,7],[35,6],[38,-11],[26,-9],[13,-17],[-15,13]]){
    cyl(x,.28,z,.32,.56,dark);
    cyl(x,1.73,z,.1,3.36,dark);
    beam(x,3.2,z,x+.62,3.66,z,.09,dark);
    box(x+.69,3.65,z,.73,.1,.4,dark);
    box(x+.73,3.53,z,.49,.14,.32,'lit');
    plant(x-.53,.12,z,.84,4);
  }
  for(const [x,z] of [[-39,-6],[34,10],[-35,30],[38,-30]]){
    round(x,.16,z,4.83,.32,2.83,stone,.35);
    for(const s of signs){
      for(const t of signs)box(x+1.84*s,1.67,z+t,.14,3.25,.14,green);
      box(x,3.3,z+.84*s,4.69,.16,1.85,sand,0,0,s*.22);
    }
    for(let i=-5;i<=5;i++)box(x+i*.39,3.68,z,.23,.13,2.98,wood);
    box(x,1.03,z,3.82,1.59,1.98,0x3d7977);
    box(x,1.91,z,4.23,.16,2.44,wood);
    plant(x-2.45,.18,z,1.45,4)
  }
  // A quiet perimeter of low courtyard houses frames the playable blocks.
  for(let j=0;j<4;j++)for(let k=-4;k<=4;k++){
    if((j*3+k+12)%4===0)continue;
    const x=j<2?(j===0?-54:54)+1.6*Math.cos(k*4):k*10,z=j<2?k*9:(j===2?-45:42)+1.55*Math.sin(k*2);
    if(Math.abs(x)<17||Math.abs(z+21+x*.19)<6)continue;
    shadow(x,z,10.2,7.4);
    plant(x-3.5,.12,z+1,3.9,2);
    plant(x+2.18,.12,z+2.8,1.43,4);
    const h=3.15+Math.abs((k*11+j*13)%4)*.52;
    const c=[0xf0d6af,0x9ebcb3,0xd9ab95,0xe7dfc9][Math.abs(k+j)%4];
    box(x,h/2,z,5.8,h,4.42,c);box(x,h,z,6.12,.24,4.81,sand);
    box(x,h+.17,z,5.78,.19,4.4,0x536a70);box(x+.7,h+.51,z-.49,2.71,.57,2.17,c);
    for(const s of signs){
      box(x+2.92*s,h*.49,z,.13,h*.51,2.79,0x446378);
      for(let l=-1;l<=1;l++)box(x+3*s,h*.49,z+l*.9,.16,h*.53,.11,sand);
      box(x+s*2.72,h*.5,z+2.21,.2,h,.16,stone);
    }
    box(x,.11,z+2.6,6.22,.22,1.13,stone);
    box(x-.97,1.34,z+2.4,1.26,2.67,.13,dark);
    box(x-.97,2.76,z+2.78,1.94,.19,1.1,j%2?0xb77356:green);
    if(k%2===0)for(let l=-2;l<=2;l++)box(x+l,h+.91,z-.34,.92,.12,2.41,0x457687,0,0,.13);
    else for(let l=-1;l<=1;l++)plant(x+.77*l,h+.95,z-.44,1.36,4);
    for(const s of signs)for(let i=-2;i<=2;i++){
      box(x+i,h*.58,z+s*2.23,.74,h*.45,.085,0x397078);
      box(x+i,h*.35,z+s*2.29,.88,.11,.24,sand)
    }
  }
}

export function createDistrict(){
 let place,env;
 const rotors=[];
 const district={
   grove,
   init(context){
     env=context;place=architecture(context);
   },
   venue(lot){
     if(lot.id==='visual-novel')return;
     const painter=lot.id==='borrowed-dawn'?fortress:['hex-grid','variety'].includes(lot.id)?east:['miffy','fruit-slot'].includes(lot.id)?south:west;
     place(lot,painter);
   },
   finish(reserves){
     const at=(id,x,z,paint)=>place({id,x,z},paint);
     at('platform',20,-27.99,station).rotation.y=rot;
     at('rose',-21,29.85,square);at('harbour',17,30.12,square);
     reserves.forEach(([x,z],i)=>at(String(i),x,z,garden));
     at('street',0,0,commons);
     env.grove.finish();
     const ball=at('marble',17,20.44,({ball})=>ball(-1.48,7.73,1.94,.4,.4,.4,'lit'));
     const record=at('grooves',-36.44,-26.19,({box})=>{
       for(const s of signs){
         box(.48*s,6.722,0,.24,.018,.103,sand);
         for(let i=0;i<4;i++)box(s*(1.18+.21*i),6.672-i*.01,0,.123,.02,.32+.074*i,0x637895)
       }
     });
     for(const p of [ball,record])p.traverse(o=>{o.castShadow=false});
     rotors.push([ball,-.71],[record,.92]);
   },
   train(group){
     const car=place({id:'tram',x:0,z:0},tram);
     car.traverse(o=>{o.castShadow=false});group.add(car)
   },
   animate(t){for(const [part,speed] of rotors)part.rotation.y=t*speed}
 };
 return district
}


import {readCache} from './cache.js';

export async function load(){
 const district=createDistrict();
 const [art,cache]=await Promise.all([base(district),readCache()]);
 const init=district.init;
 district.init=context=>init({...context,cache});
 return art;
}
