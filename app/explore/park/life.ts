import { WIDTH, PARK_HEIGHT } from '../city';
import { parkLots } from './lots';
import { route, type Point } from './motion';
import { pedestrian, cat, rabbit, sparrow } from './sprites';
import { streetcar } from './tram';

// Foot anchors traced on the paths, excluding the light-rail reservation.
const walks: [Point[],number,number,number][] = [
  [[[669,601],[645,614],[627,638],[623,660],[632,688],[661,708],[704,722],[757,728],[817,725],[859,714],[900,699],[924,678],[933,653]],22,1.9,2],
  [[[745,492],[800,479],[831,461],[844,440],[839,414],[825,394],[807,379]],19,3.1,4],
  [[[1048,666],[1022,693],[989,714],[948,731],[983,746],[1028,764],[1075,785],[1125,805],[1157,850],[1139,876],[1148,906],[1174,924],[1219,936],[1264,930],[1299,914]],25,2.7,11],
  [[[1290,283],[1262,304],[1228,302],[1175,291],[1122,287],[1061,294],[1022,310],[987,336]],20,3,3],
  [[[214,935],[241,947],[286,950],[320,943],[347,923],[359,896],[347,875]],18,2.4,1],
  [[[240,274],[276,289],[323,284],[365,262],[408,251],[448,259],[479,279]],19,2.2,8],
  [[[1129,848],[1152,881],[1167,930],[1163,955],[1147,976],[1092,1005],[1048,1029],[1031,1051]],20,2,3],
  [[[777,1344],[824,1344],[802,1358],[762,1375],[731,1403],[749,1436],[797,1459],[869,1471],[932,1461],[978,1444]],21,2.8,7],
  [[[1017,1344],[1055,1341],[1091,1340],[1147,1334],[1186,1327],[1231,1306]],18,3.6,0],

];
function mask(points:Point[]) {
  const path=new Path2D();
  path.rect(0,0,WIDTH,PARK_HEIGHT);
  path.moveTo(...points[0]);
  points.slice(1).forEach(p=>path.lineTo(...p));
  path.closePath();
  return path;
}

export function animatePark(canvas:HTMLCanvasElement) {
  const ctx=canvas.getContext('2d')!;
  const walkers=walks.map(([points,speed,pause,offset],style)=>{
    const path=route(points,speed,pause);
    return (t:number)=>pedestrian(ctx,path(t+offset),style%5);
  });
  const tower=parkLots.find(l=>l.project.id==='pivotlens');
  const masks=[
    ...(tower?[mask(tower.shape.map(([x,y])=>[x,y] as Point))]:[]),
    // Platform edge, shelter, supports and bench occlude the far track.
    mask([[633,314],[770,257],[806,266],[806,272],[670,332],[633,319]]),
    mask([[666,262],[762,222],[780,227],[778,232],[681,272],[666,268]]),
    mask([[678,270],[684,268],[684,299],[678,301]]),
    mask([[756,236],[762,234],[762,267],[756,270]]),
    mask([[705,278],[746,262],[748,278],[711,295]]),
  ];
  const kitty=route([[743,694],[712,681],[680,670],[659,675],[681,695],[720,707]],15,3.8);
  const bunny=route([[740,448],[760,454],[789,447],[809,433],[785,427],[766,432]],24,3.6);
  const river=route([[498,1010],[868,844]],20,1);
  function draw(t:number) {
    ctx.clearRect(0,0,WIDTH,PARK_HEIGHT);
    streetcar(ctx,t,masks);
    for (const walk of walkers) walk(t);
    cat(ctx,kitty(t+2),t);
    rabbit(ctx,bunny(t+1),t);
    sparrow(ctx,t);
    // Short glints following the two tiers of the plaza fountain.
    for(let i=0;i<25;i++){
      const u=(t*1.55+i*.314)%1, side=i%2?1:-1;
      const x=871+side*(i%3===0?8:24)*u;
      const y=(i%3===0?1342:1367)-28*u*(1-u)+u*u*21;
      ctx.fillStyle=i%3===0?'#ffffff':'#d2ffff';
      ctx.fillRect(Math.round(x),Math.round(y),2,3);
    }
    // Light skims the river below the footbridge.
    for(let i=0;i<56;i++){
      const p = river(i*.789);
      const alpha=Math.sin(t*2+i*2.2);
      if (alpha<0) continue;
      ctx.fillStyle='rgba(236,255,255,'+(alpha*.76)+')';
      ctx.fillRect(Math.round(p.x+Math.sin(i*1.3)*33),Math.round(p.y+Math.cos(i*4.2)*17),4+(i%7),1);
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, elapsed=0, previous=0;
  function tick(now:number) {
    if(now-previous>=1000/30-1) {
      elapsed+=Math.min(100,now-previous)/1000;
      previous=now;
      draw(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(document.hidden) return;
    previous=performance.now();
    draw(reduced.matches?4:elapsed);
    if(!reduced.matches) frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
  return ()=>{
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',sync);
    reduced.removeEventListener('change',sync);
  };
}
