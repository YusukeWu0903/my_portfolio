import { route } from './motion';

type Brush = CanvasRenderingContext2D;
type Pose = ReturnType<ReturnType<typeof route>>;
const ink='#322b43';
const palettes = [
  ['#43304a','#795061','#dc5148','#ff9571','#33465d'],
  ['#272737','#605264','#376ea1','#92c8da','#413b53'],
  ['#713d30','#b67546','#e8a33e','#ffe498','#354462'],
  ['#34283c','#725875','#63528c','#bea3dd','#374054'],
  ['#392c32','#67523a','#1b886e','#7dd5b2','#645069'],
];

function pixels(ctx:Brush, x:number, y:number, rows:string[], colors:Record<string,string>){
  rows.forEach((row,j)=>{
    for (let i=0;i<row.length;i++) {
      const color = colors[row[i]];
      if (color) {ctx.fillStyle=color;ctx.fillRect(x+i,y+j,1,1);}
    }
  });
}
function shadow(ctx:Brush,w:number) {
  ctx.fillStyle='#312a533b';ctx.beginPath();ctx.ellipse(-1,0,w,2.3,0,0,Math.PI*2);ctx.fill();
}

// Side and rear three-quarter faces, plus eight foot positions per stride.
// Each stance foot travels backward at ground speed for half a cycle.
export function pedestrian(ctx:Brush,pose:Pose,style:number) {
  const {x,y,dx,dy,walking,distance}=pose;
  const [hair,shine,coat,highlight,pants]=palettes[style];
  const back=dy<0 && Math.abs(dy)>.27*Math.abs(dx);
  const step=walking?Math.floor(distance/1.8)%8:0;
  const bounce=walking && step%4===2 ? 1 : 0;
  const arm=walking?[3,2,0,-2,-3,-2,0,2][step]:0;
  const col={k:ink,h:hair,b:shine,p:'#f7c39a',s:'#cd886c',c:coat,l:highlight,w:'#ffefca',t:pants};
  ctx.save();ctx.translate(Math.round(x),Math.round(y));shadow(ctx,7);
  ctx.scale(dx<0?-1:1,1);
  function limb(sx:number,sy:number,tx:number,ty:number,color:string) {
    for(const [width,fill] of [[4,ink],[2,color]] as const) {
      for(let i=0;i<=6;i++){
        const px=Math.round(sx+(tx-sx)*i/6),py=Math.round(sy+(ty-sy)*i/6);
        ctx.fillStyle=fill;ctx.fillRect(px-width/2,py-width/2,width,width);
      }
    }
  }
  function leg(near:boolean) {
    const k=(step+(near?0:4))%8;
    const px=walking?[4,2,0,-2,-4,-2,0,2][k]:near?-2:2;
    const py=-2-(walking?[0,0,0,0,0,2,3,2][k]:0);
    limb(near?-1:1,-8-bounce,px,py,near?pants:'#313449');
    ctx.fillStyle=ink;ctx.fillRect(px-2,py,5,2);
    ctx.fillStyle='#f6eed5';ctx.fillRect(px-1,py,3,1);
  }
  leg(false);leg(true);
  ctx.translate(0,-bounce);
  limb(1,-15,2+arm,-10,coat);
  pixels(ctx,-5,-17,[
    '..kkkkkk..','.kwwwwwwk.','.kcllllck.','.kclllcck.','.kclllcck.',
    '.kcllccck.','.kcccccck.','.kcccccck.','.kkkkkkkk.',
  ],col);
  if (style===0 || style===3) {
    pixels(ctx,-6,-12,['..kcccccck..','.kclcccccck.','.kcccccccck.','kkkkkkkkkkkk'],col);
  }
  limb(-2,-14,-2-arm,-10,highlight);
  ctx.fillStyle=col.p;ctx.fillRect(-3-arm,-10,2,2);
  if (style%2===1) pixels(ctx,-7,-15,['.kkkk.','kbbbbk','kbwwbk','kbbbbk','khhhhk','.kkkk.'],col);
  if (style===3) pixels(ctx,-8,-23,['.kkk.','kbhhk','khhhk','khhk.','khk..','.k...'],col);
  pixels(ctx,-6,-27,[
    '...kkkkk....','..khbbbhkk..','.khbbhhhhhk.','khbhhhhhhbhk',
    ...back ? ['khbhhhhhhhhk','khhhhhhhhhhk','khhhhhhhhphk','khhhhhhhhpsk','.khhhhhhhsk.','..khhhhhhk..','...kkkkkk...'] :
      ['khhhhhhbhhhk','khhhhpphpppk','khhhpppppppk','khhpsppkpppk','.khpspppppsk','..khssppppk.','...kkkkkkk..'],
  ],col);
  if(style===2) pixels(ctx,-6,-28,['..kkkkkkk....','.kwwwwwwwk...', '.kwlllllllk..','klllllllllllk','kkkkkkkkkkkkk'],col);
  ctx.restore();
}

export function cat(ctx:Brush,pose:Pose,t:number) {
  const col={k:ink,o:'#da763a',g:'#ffa950',w:'#ffefd6',b:'#994225'};
  ctx.save();ctx.translate(Math.round(pose.x),Math.round(pose.y));shadow(ctx,8);
  ctx.scale(pose.dx<0?-1:1,1);
  const step=pose.walking?Math.floor(pose.distance/1.4)%6:0;
  for(const x of [-5,3]) {
    const foot=[2,1,0,-1,-2,0][(step+(x>0?3:0))%6];
    pixels(ctx,x+foot-1,-4,['kok','kwk','kwk','kkk'],col);
  }
  const tip=Math.round(Math.sin(t*4)*2);
  pixels(ctx,-12,-12+tip,['.kk..','kwk..','kgk..','kok..','.kok.','..kok','...kk'],col);
  pixels(ctx,-8,-8,['kok','.kok'],col);
  pixels(ctx,-9,-9,['.kkk.kkkkkkkk..','..kkogbogbgogkk','..koggbggbgggok','..kogggggggwgok','..koogwwwwwwwk.','...kkkkkkkkkk..'],col);
  const blink=t%3.7<.16;
  pixels(ctx,0,-14+(pose.walking?step%2:Math.round(Math.sin(t*2))),[
    'k.....k..','kk...kk..','kgkkkgkk.','kggbgggk.','koggggggk',
    blink?'kgggggggk':'kggkgwgkk','.kgwwwwk.','..kkkkk..'],col);
  ctx.restore();
}
export function rabbit(ctx:Brush,pose:Pose,t:number) {
  const col={k:'#594360',p:'#f8b6ad',w:'#fff9e2',s:'#cfbec6'};
  ctx.save();ctx.translate(Math.round(pose.x),Math.round(pose.y));shadow(ctx,7);
  ctx.scale(pose.dx<0?-1:1,1);
  const u=pose.distance/14%1;
  const h=pose.walking?Math.round(4*4*u*(1-u)):0;
  const grazing=!pose.walking && Math.sin(t*4)>.1;
  ctx.translate(0,-h);
  pixels(ctx,-8,-9,['....kkkk...','..kkwwwwkk.','..kwwwwwwkk','kkkwwwwwwwk','kwkwswwwwwk','kkkwsswwwsk','..kwswwwssk','..kswwkkwwk','..kkkk.kkkk'],col);
  if(h>1) pixels(ctx,-9,-3,['..kkkk.....kkkk','kkwwwk.....kwwk','kkkkk......kkkk'],col);
  pixels(ctx,0,grazing?-13:-17,[
    'k...k...','kwk.kwk.','kpkkpwk.','kpkkpwk.','kwkkwwk.','.kwwwwk.','kwwwwwwk','kwwwwkwk','kswwwwwk','.kswwwk.','..kkkk..',
  ],col);
  ctx.restore();
}

// Land on the grass beside the bench, peck, then leave the park for a while.
export function sparrow(ctx:Brush,seconds:number) {
  const t=seconds%23;
  if (t>14) return;
  const landing=Math.max(0,1-t/3), leaving=Math.max(0,(t-10)/4);
  const air=landing+leaving;
  const hops=Math.min(3,Math.max(0,(t-5)*2));
  const x=840+9*hops-880*landing*landing+740*leaving*leaving;
  const y=681-720*air*air-32*air-4*Math.sin(Math.PI*hops)**2;
  const colors={k:'#382b41',b:'#9e6241',w:'#ffedd6',g:'#d5a258'};
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  if (!air) shadow(ctx,5);
  const peck=!air && Math.cos(t*6)>.65;
  pixels(ctx,-7,-6,['k...kkbbbkk..','.kkkbbbbbwwk.','..kbbbbwwwk..','...kkwwwkk...','.....k.k.....'],colors);
  if (air) {
    const wing=Math.sin(t*28)>0;
    pixels(ctx,-6,wing?-16:-5,wing?['k......','kbk....','kbbk...','.kbbk..','.kbbbk.','..kbbk.','...kbk.','....kk.']:['.kbbbk.','.kbbk..','kbbk...','kbk....','kk.....'],colors);
  }
  pixels(ctx,0,peck?-5:-10,['.kkk..','kbbbk.','kbkwkk','kbwwkg','.kkk..'],colors);
  ctx.restore();
}
