type Box = { left: number; top: number; width: number; height: number };
type Point = { x: number; y: number };

// Fractions of the projected casino silhouette, from the crown to the outer wall.
const arc = [[.195,.03],[.302,.11],[.410,.17],[.505,.275],[.563,.462],[.578,.69]];
const clamp = (v:number, lo:number, hi:number) => Math.max(lo,Math.min(v,hi));

export function shortcutLayout(count:number, building:Box, pin:Box, mini:Box, w:number,h:number) {
  const size = Math.round(56*clamp(Math.min(w/1366,building.width/780),.7,1.12));
  const radius = size/2 + 6;
  const center = building.left + building.width/2;
  const span = Math.max(building.width,575);
  const rise = building.width < 620 ? span*.51 : building.height;
  const positions:Point[] = [];
  // Keep the approved four positions as the list grows. Then alternate wings.
  const first = count>=4 ? [0,2,1,3] : [0,1,2];
  for(let i=0;i<Math.min(count,arc.length*2);i++){
    const index=first[i] ?? i;
    const [dx,dy]=arc[Math.floor(index/2)];
    positions.push({ x:center+(index%2 ? 1 : -1)*span*dx, y:building.top+rise*dy });
  }

  // Shorten the outer part of both arcs together on narrower windows.
  const end = Math.max(...positions.map(p=>p.y));
  const start = positions[0]?.y ?? 0;
  const limit = mini.top-radius-8;
  if (end>start && end>limit && positions.some(p=>p.x+radius>mini.left)) {
    for(const p of positions) p.y=start+(p.y-start)*Math.max(0,(limit-start)/(end-start));
  }
  const clear = positions.every(({x,y},i) =>
    x>radius && x<w-radius && y>90+radius && y<h-70-radius &&
    (x+radius<mini.left || y+radius<mini.top) &&
    (x+radius<pin.left || x-radius>pin.left+pin.width || y-radius>pin.top+pin.height) &&
    positions.slice(0,i).every(q=>Math.hypot(q.x-x,q.y-y)>=size+8));

  // A panned or very large landmark can put a whole wing offscreen. Use
  // compact rows above or below the label, keeping the label itself clickable.
  if(!clear || count>positions.length){
    const step=size+12;
    const columns=Math.max(1,Math.min(count,Math.floor((w-32)/step)));
    const rows=Math.ceil(count/columns);
    const startX=clamp(center-columns*step/2,12,w-12-columns*step);
    const y=pin.top-rows*step>78 ? pin.top-rows*step-5 : pin.top+pin.height+12;
    const startY=clamp(y,78,Math.max(78,mini.top-rows*step-8));
    positions.length=0;
    for(let i=0;i<count;i++)positions.push({
      x:startX+(i%columns+.5)*step,
      y:startY+(Math.floor(i/columns)+.5)*step,
    });
  }
  // The air between roof, buttons and label belongs to the hover region.
  const xs=positions.map(p=>p.x), ys=positions.map(p=>p.y);
  return { size, positions, width:w, zone:{
    left:Math.min(building.left,pin.left,...xs)-radius,
    right:Math.max(building.left+building.width,pin.left+pin.width,...xs)+radius,
    top:Math.min(building.top,pin.top,...ys)-radius,
    bottom:Math.max(building.top+building.height,pin.top+pin.height,...ys)+radius,
  }};
}
