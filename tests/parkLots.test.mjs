import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';

test('gallery shares a site, games occupy distinct lots and overflow stays searchable', async () => {
  // Next resolves extensionless imports. Apply equivalent resolution only here.
  const hook = registerHooks({resolve(id,context,next) {
    if(context.parentURL?.endsWith('.ts') && id.startsWith('.') && !id.endsWith('.ts')) return next(id+'.ts',context);
    return next(id,context);
  }});
  const {projects}=await import('../app/data/projects.ts');
  const original=projects.length;
  try {
    for(let n=1;n<=4;n++) projects.push({...projects[0],id:'test-'+n,title:'追加作品 '+n});
    const {parkLots,addedLots,galleryFloors,parkSiteId,parkTourIds}=await import('../app/explore/park/lots.ts');
    const lookup = id => parkLots.find(lot=>lot.project.id===parkSiteId(id));
    assert.deepEqual(galleryFloors.map(f=>f.id),['miffy','mimi','eris']);
    assert.equal(lookup('miffy'),lookup('mimi'));
    assert.equal(lookup('miffy'),lookup('eris'));
    assert.equal(lookup('miffy').x,1053);
    assert.equal(lookup('print-ledger').x,1357.5);
    assert.equal(lookup('space-crash').x,169.5);
    assert.equal(lookup('loteria').x,104);
    assert.equal(lookup('test-1').x,1417);
    assert.equal(parkLots.length,original-2+3);
    assert.deepEqual(parkTourIds,projects.slice(0,-1).map(p=>p.id));
    assert.equal(addedLots.length,4);
    assert.equal(projects.at(-1).id,'test-4');
    assert.equal(lookup('test-4'),undefined);
    const bounds = item=>[0,1].map(i=>[Math.min(...item.shape.map(p=>p[i])),Math.max(...item.shape.map(p=>p[i]))]);
    for(const a of [lookup('space-crash'),...addedLots]) {
      assert(a.shape.every(([x,y])=>x>=0 && x<1536 && y>=0 && y<1024));
      for(const b of parkLots.filter(b=>b!==a)) {
        assert(bounds(a).some(([lo,hi],j)=>hi<bounds(b)[j][0] || lo>bounds(b)[j][1]),a.name+' overlaps '+b.name);
      }
    }
  } finally {
    projects.length=original;
    hook.deregister();
  }
});
