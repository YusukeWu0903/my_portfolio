import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../public/portfolio-city/vendor/three.module.js';
import { architecture } from '../app/explore/quay/architecture.js';
import { west } from '../app/explore/quay/west.js';
import { east } from '../app/explore/quay/east.js';
import { fortress } from '../app/explore/quay/fortress.js';
import { south } from '../app/explore/quay/south.js';

const world=JSON.parse(readFileSync(new URL('../app/explore/garden/world.json',import.meta.url)));
const studios={'material-library':west,pivotlens:west,'print-ledger':west,
  'hex-grid':east,variety:east,miffy:south,'fruit-slot':south,'borrowed-dawn':fortress};
for(const [id,paint] of Object.entries(studios)){
  test('quay plot and batched geometry: '+id,()=>{
    const site=world.solids.find(s=>s.name===id);
    const w=site.X-site.x,d=site.Z-site.z;
    const scene=new T.Scene();
    const build=architecture({scene,sky:null,shadow(){},plant(){},canvasMap:()=>null});
    const block=build({id,x:0,z:0,w,d,h:site.top},paint);
    const bounds=new T.Box3().setFromObject(block);
    assert.ok(bounds.min.y>=-.05&&bounds.max.y>site.top*.78,JSON.stringify(bounds));
    assert.ok(bounds.min.x>=-w/2-1&&bounds.max.x<=w/2+1,'plot width');
    assert.ok(bounds.min.z>=-d/2-1&&bounds.max.z<=d/2+1.75,'entrance landing');
    assert.ok(block.children.length<=10,'keep static details batched');
    for(const obj of block.children){
      const {geometry:g}=obj;
      assert.ok(g.attributes.position.array.every(Number.isFinite));
      assert.ok(g.attributes.normal.array.every(Number.isFinite));
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
    }
  });
}

import { gunzipSync } from 'node:zlib';
import { bake } from '../app/explore/quay/bake.mjs';
import { unpack } from '../app/explore/quay/cache.js';

test('quay prebuilt batches agree with the editable sources',()=>{
 const bytes=gunzipSync(readFileSync(new URL('../public/quay/venues.mesh',import.meta.url)));
 assert.ok(bytes.equals(bake()),'Regenerate with node app/explore/quay/bake.mjs');
 const batches=unpack(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 for(const id of [...Object.keys(studios),'platform','tram','marble','grooves','street','rose','harbour','0','1','2']){
   assert.ok(batches.has(id),id);
   for(const [,g] of batches.get(id))assert.ok(g.index.count>0);
 }
});


test('the ninth venue keeps the east path open and can render without a cached mesh',()=>{
  const site=world.solids.find(s=>s.name==='borrowed-dawn');
  const lot={id:site.name,x:(site.x+site.X)/2,z:(site.z+site.Z)/2,
    w:site.X-site.x,d:site.Z-site.z,h:site.top};
  const bytes=gunzipSync(readFileSync(new URL('../public/quay/venues.mesh',import.meta.url)));
  const cache=unpack(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  const render=()=>architecture({
    scene:new T.Scene(),sky:null,shadow(){},plant(){},canvasMap:()=>null,cache
  })(lot,fortress);
  const cached=render();
  cache.delete(lot.id);
  const live=render();
  const extent=new T.Box3().setFromObject(live);
  assert.ok(extent.max.x<45-1.68/2, 'east path');
  assert.ok(extent.max.y<=site.top, 'crown is within the selection height');
  assert.ok(extent.max.z<11 && extent.max.z>=11-2.3/2, 'gate steps meet the promenade');
  assert.ok(live.children.some(obj=>obj.name==='lit'));
  assert.deepEqual(cached.children.map(o=>o.name),live.children.map(o=>o.name));
  for(const [i,obj] of live.children.entries()){
    const saved=cached.children[i].geometry;
    assert.deepEqual(saved.attributes.position.array,obj.geometry.attributes.position.array);
    assert.equal(saved.index.count,obj.geometry.index.count);
  }
});
