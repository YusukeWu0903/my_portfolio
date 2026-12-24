type Box = { left: number; top: number; width: number; height: number };
type Point = { x: number; y: number };

// Fractions of the projected casino silhouette, from the crown to the outer wall.
const arc = [[.195,.03],[.302,.11],[.410,.17],[.505,.275],[.563,.462],[.578,.69]];
const clamp = (v:number, lo:number, hi:number) => Math.max(lo,Math.min(v,hi));

export function shortcutLayout(count:number, building:Box, pin:Box, mini:Box, w:number,h:number,touch=false) {
  if(touch) {
    // Keep both the label and the bottom corners available on short screens.
    const positions:Point[] = [];
    const compact = h < 500;
    const left = compact ? (w < 680 ? 66 : 16) : 10;
    const right = compact ? mini.left-6 : w-10;
    const available = right-left;
    const topSpace = pin.top - 74;
    const below = Math.max(72,pin.top + pin.height + 10);
    const bottomSpace = (compact ? h-58 : Math.min(h-164,mini.top-6)) - below;
    const capacity = (free:number,step:number) => Math.max(0,Math.floor(free/step));
    let step = clamp(Math.floor(available/6),48,60);
    const columns = (space:number) => Math.max(1, Math.floor(available/space));
    while(step>46 && (capacity(topSpace,step)+capacity(bottomSpace,step))*columns(step)<count) step--;
    const rows = Math.ceil(count/columns(step));
    const above = bottomSpace>=rows*step && topSpace<rows*step ? 0 : Math.min(rows,capacity(topSpace,step));
    const arch = rows===1 && !compact ? clamp((above ? topSpace : bottomSpace)-step,0,14) : 0;
    const x = pin.left + pin.width/2;
    for(let first=0,row=0;first<count;row++){
      const n=Math.ceil((count-first)/(rows-row));
      const start=clamp(x-n*step/2,left,right-n*step);
      const y=(row<above ? pin.top-10-arch : below)+(row-above+.5)*step;
      for(let i=0;i<n;i++){
        const edge=n>1 ? (i*2/(n-1)-1)**2 : 0;
        positions.push({x:start+(i+.5)*step,y:y+edge*arch});
      }
      first+=n;
    }
    return {size:step-10,positions,touch,width:w,zone:{left:0,right:w,top:0,bottom:h}};
  }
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
  return { size, positions, touch, width:w, zone:{
    left:Math.min(building.left,pin.left,...xs)-radius,
    right:Math.max(building.left+building.width,pin.left+pin.width,...xs)+radius,
    top:Math.min(building.top,pin.top,...ys)-radius,
    bottom:Math.max(building.top+building.height,pin.top+pin.height,...ys)+radius,
  }};
}
