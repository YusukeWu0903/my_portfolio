import test from 'node:test';
import assert from 'node:assert/strict';
import { route, tramAt, trackHeight } from '../app/explore/park/motion.ts';

test('car travels both ways, dwells four seconds each way, closes doors before departure', () => {
  for (const t of [2.45,22.45]) {
    const sign=t<20 ? 1 : -1;
    const a=tramAt(t-2), b=tramAt(t-.5), c=tramAt(t);
    assert.ok(sign*(b.x-a.x)>0 && sign*(c.x-b.x)>0);
    assert.ok(Math.abs(c.x-b.x)*3 < Math.abs(b.x-a.x));
    assert.equal(c.door,0);
    for(let i=0;i<=40;i++) {
      const stop=tramAt(t+i/10);
      assert.equal(stop.x,708);
      assert.equal(stop.outbound,t<20);
      assert.equal(stop.y,trackHeight(708));
    }
    assert.equal(tramAt(t+2).door,1);
    assert.equal(tramAt(t+4).door,0);
    assert.ok(sign*(tramAt(t+5).x-c.x)>0);
    assert.equal(tramAt(t+5).door,0);
  }
  for(let tick=0;tick<1200;tick++) {
    const time=tick/30;
    const pose=tramAt(time);
    assert.ok(Math.abs(pose.x-tramAt(time+40).x)<1e-8);
    assert.ok(Number.isFinite(pose.y));
    if (pose.door>0) assert.equal(pose.x,708);
  }
});

test('walkers turn at the path endpoints and rest without stepping', () => {
  const sample=route([[0,0],[10,0],[10,20]],10,2);
  assert.equal(sample(.5).x,5);
  assert.equal(sample(1).y,0);
  assert.equal(sample(4).y,20);
  assert.equal(sample(5.8).walking,false);
  assert.equal(sample(6).walking,true);
  assert.ok(sample(6).dy<0);
  assert.ok(Math.abs(sample(9.3).x-5)<1e-8);
  assert.equal(sample(10.5).walking,false);
  assert.deepEqual(sample(11.8),sample(0));
});
