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
