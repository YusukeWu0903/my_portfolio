import { tramAt, type Point } from './motion';

type Brush = CanvasRenderingContext2D;
const ink='#252c45';

export function polygon(ctx:Brush, points:Point[], fill:string, outline=ink, line=1.3) {
  ctx.beginPath();
  for (const [x,y] of points) ctx.lineTo(x,y);
  ctx.closePath();
  ctx.fillStyle=fill; ctx.fill();
  if (outline) {ctx.strokeStyle=outline;ctx.lineWidth=line;ctx.stroke();}
}

// A double-ended streetcar. The rail and cross-rail axes are projected
// separately so the body never flips when the driver changes ends.
export function streetcar(ctx:Brush,seconds:number,occluders:Path2D[]) {
  const {x,y,door,outbound}=tramAt(seconds);
  if (x < -90 || x>1470) return;
  ctx.save();
  for (const mask of occluders) ctx.clip(mask,'evenodd');
  ctx.translate(Math.round(x),Math.round(y));
  const iso=(u:number,v:number,z:number):Point => [u+v,-u*(x<440?.418:x>1040?.438:.412)+v*.414-z];
  function face(left:number,right:number,bottom:number,top:number,color:string,side=true,stroke='',weight=1) {
    const p=(u:number,h:number)=>side ? iso(u,15,h) : iso(-66,u,h);
    polygon(ctx,[p(left,bottom),p(right,bottom),p(right,top),p(left,top)],color,stroke,weight);
  }
  function roof(z:number,a:number,b:number,w:number,color:string) {
    polygon(ctx,[iso(a,-w,z),iso(b,-w,z),iso(b,w,z),iso(a,w,z)],color);
  }
  polygon(ctx,[iso(-70,-19,0),iso(66,-20,0),iso(72,19,0),iso(-70,22,0)],'#302c4955','');
  for (const u of [-48,-33,31,46]) {
    const [a,b]=iso(u,10,4);
    ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(a,b,5,6,.35,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#86869a';ctx.fillRect(a-2,b-2,4,4);
  }
  for (const side of [true,false]) {
    const w=side?66:15;
    face(-w,w,6,48,side?'#fff0ca':'#e3d7b4',side,ink,1.8);
    face(-w+.5,w-.5,7,21,side?'#128281':'#126267',side);
    face(-w,w,7,10,'#154556',side);
    face(-w,w,21,23,'#e4904a',side);
    face(-w,w,45,48,'#b64e32',side);
  }
  for (const start of [-63,-31,-17,-3,11,25,55]) {
    const w=Math.abs(start)>45?8:11;
    face(start,start+w,26,42,'#255264',true,ink);
    face(start+1,start+w-1,33,41,'#729eae');
    face(start+1,start+3,31,41,'#b5d6d2');
    face(start,start+w,38,39,ink);
  }
  for (const start of [-53,38]) {
    face(start,start+14,9,43,'#263345',true,ink);
    const panel=6.5*(1-door);
    for (const edge of [start+.5,start+13.5-panel]) if (panel>0) {
      face(edge,edge+panel,10,42,'#e8d4ac');
      face(edge,edge+panel,11,21,'#146b6a');
      if (panel>2) face(edge+1,edge+panel-1,24,40,'#366071');
    }
    face(start,start+14,9,10.5,'#ffcf75');
  }
  face(-13,13,25,42,'#203248',false,ink);
  face(-12,12,31,41,'#598594',false);
  face(-8,-5,31,41,'#bbd7ce',false);
  face(-1,1,25,42,ink,false);
  face(-9,9,42,47,ink,false);
  face(-6,6,43.5,45,'#ffd56c',false);
  for (const v of [-11,7]) face(v,v+4,13,18,outbound?'#ff7e61':'#fff391',false,ink);
  roof(49,-66,66,15,'#ebe1cb');
  roof(51,-58,58,11,'#a3b3b8');
  roof(54,-56,-34,8,'#e4e1d9');
  roof(54,32,54,8,'#e4e1d9');
  for (const u of [-52,-47,-42,-37,36,41,46,51])
    polygon(ctx,[iso(u,-6,54),iso(u,6,54),iso(u+1,6,54),iso(u+1,-6,54)],'#7b8792','');
  // Diamond pantograph and contact shoe.
  for (const v of [-3,3]) {
    ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.beginPath();
    for (const [u,z] of [[-8,52],[-18,58],[-6,68],[6,58],[-8,52]]) ctx.lineTo(...iso(u,v,z));
    ctx.stroke();
  }
  ctx.beginPath();ctx.moveTo(...iso(-6,-9,68));ctx.lineTo(...iso(-6,9,68));ctx.stroke();
  ctx.restore();
}
