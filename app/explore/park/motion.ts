export type Point = [number,number];
export const rails:Point[] = [
  [-130,620],[0,566],[200,482],[290,445],[464,391],[625,325],
  [815,246],[1000,169],[1100,125],[1350,15],[1540,-67],
];
export function trackHeight(x:number) {
  const index = rails.findIndex(p => p[0]>=x);
  if (index===0) return rails[0][1];
  if (index<0) return rails[rails.length-1][1];
  const [a,ay] = rails[index-1], [b,by] = rails[index];
  return ay+(by-ay)*(x-a)/(b-a);
}

// Short linear cruise with a quadratic braking ramp. Its derivative reaches
// zero at the platform; start the next leg by reflecting the same profile.
function braking(t:number) {
  const u = 1-t;
  return u<.32 ? 1-u*u/(.64*.84) : t/.84;
}
export function tramAt(seconds:number) {
  const phase=(seconds+4.55)%40;
  const outbound=phase<20;
  const t=phase%20;
  const stop=708, start=outbound?-115:1530, end=outbound?1530:-115;
  const x=t<7 ? start+(stop-start)*braking(t/7) : t<11 ? stop :
    stop+(end-stop)*(1-braking(Math.max(0,(18-t)/7)));
  const door=Math.max(0,Math.min(1,(t-7.3)*2.5,(10.7-t)*2.5));
  return {x,y:trackHeight(x),door,outbound};
}

// Arc-length parametrisation keeps stride amplitude tied to ground speed.
export function route(points:Point[], speed:number, pause:number) {
  const lengths = [0];
  for (let i=1;i<points.length;i++) {
    const [x,y]=points[i], [a,b]=points[i-1];
    lengths.push(lengths[i-1]+Math.hypot(x-a,(y-b)*1.45));
  }
  const length = lengths[lengths.length-1];
  const trip = length/speed;
  return (seconds:number) => {
    const phase=seconds%(2*(trip+pause)), back=phase>=trip+pause;
    const time=phase%(trip+pause);
    const travelled=Math.min(time*speed,length);
    const distance=back?length-travelled:travelled;
    const i=Math.max(1,lengths.findIndex(d=>d>=distance));
    const [x,y]=points[i-1], [a,b]=points[i];
    const u=(distance-lengths[i-1])/(lengths[i]-lengths[i-1]);
    return {x:x+(a-x)*u, y:y+(b-y)*u, dx:(a-x)*(back?-1:1), dy:(b-y)*(back?-1:1),
      distance:travelled, walking:time<trip, progress:travelled/length, back};
  };
}
