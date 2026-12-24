import test from 'node:test';
import assert from 'node:assert/strict';
import { shortcutLayout } from '../app/explore/park/shortcutLayout.ts';

for(const [w,h] of [[1366,820],[1024,768],[820,780],[1440,900],[680,500],[1920,1080]]) {
  test('casino shortcuts fit the map and grow without displacing the first four at '+w,()=>{
    const scale=Math.max(w/1290,h/1180);
    const building={left:w/2-369.5*scale,top:h-548*scale,width:739*scale,height:359*scale};
    const pin={left:w/2-85,top:building.top-42,width:170,height:36};
    const side=Math.max(152,Math.min(w*.13,220));
    const mini={left:w-side-16,top:h-side-16,width:side,height:side};
    const layout=n=>shortcutLayout(n,building,pin,mini,w,h);
    for(let count=0;count<=14;count++){
      const {size,positions,zone}=layout(count);
      assert.equal(positions.length,count);
      if(count>=5 && count<=12 && w===1366)assert.deepEqual(positions.slice(0,4),layout(4).positions);
      for(const [i,p] of positions.entries()){
        const r=size/2+4;
        assert.ok(p.x>=r && p.x<=w-r && p.y>=r && p.y<=h-r);
        assert.ok(p.x+r<=mini.left || p.y+r<=mini.top);
        assert.ok(p.x>=zone.left && p.x<=zone.right && p.y>=zone.top && p.y<=zone.bottom);
        for(const q of positions.slice(0,i))assert.ok(Math.hypot(q.x-p.x,q.y-p.y)>=2*r-.01);
      }
    }
  });
}

for (const [w,h] of [[320,568],[390,844],[430,932],[568,320],[844,390],[820,1180]]) {
  test('touch shortcuts leave the hall label clickable at '+w+'×'+h,()=>{
    const scale=Math.max(w/1290,h/1180);
    const building={left:w/2-369.5*scale,top:h-548*scale,width:739*scale,height:359*scale};
    const side=w<370?86:h<540?116:w<680?108:152;
    const mini={left:w-side-14,top:h-side-14,width:side,height:side};
    for (const top of [84,Math.max(84,building.top-41),h-170]) {
      const pin={left:w/2-76,top,width:152,height:36};
      for (const count of [1,4,5,6,7,10,11,12]) {
        const {positions,size}=shortcutLayout(count,building,pin,mini,w,h,true);
        assert.equal(positions.length,count);
        const r=(size+8)/2;
        assert.ok(r>=22);
        for (const [i,{x,y}] of positions.entries()) {
          assert.ok(x>=r && x<=w-r && y>=r+64 && y<=h-r-56,JSON.stringify({count,x,y,top}));
          assert.ok(y+r<=pin.top || y-r>=pin.top+pin.height);
          assert.ok(x+r<=mini.left || y+r<=mini.top);
          for (const p of positions.slice(0,i)) assert.ok(Math.hypot(p.x-x,p.y-y)>=r*2);
        }
      }
    }
  });
}
