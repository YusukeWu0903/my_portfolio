import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';

test('casino and gallery each share one site, extra games never claim vacant land', async () => {
  // Next resolves extensionless imports. Apply equivalent resolution only here.
  const hook = registerHooks({resolve(id,context,next) {
    if(context.parentURL?.endsWith('.ts') && id.startsWith('.') && !id.endsWith('.ts')) return next(id+'.ts',context);
    return next(id,context);
  }});
  const {projects}=await import('../app/data/projects.ts');
  const original=projects.length;
  try {
    for(let n=1;n<=9;n++) projects.push({...projects.find(p=>p.id==='jhandi-munda'),id:'game-'+n});
    projects.push({...projects[0],id:'unplaced'});
    const {parkLots,casinoGames,galleryFloors,parkSiteId,parkTourIds}=await import('../app/explore/park/lots.ts');
    const lookup = id => parkLots.find(lot=>lot.project.id===parkSiteId(id));
    assert.deepEqual(galleryFloors.map(f=>f.id),['miffy','mimi','eris']);
    assert.equal(lookup('miffy'),lookup('mimi'));
    assert.equal(lookup('miffy'),lookup('eris'));
    assert.equal(lookup('miffy').x,1053);
    assert.equal(lookup('print-ledger').x,1357.5);
    assert.equal(casinoGames.length,13);
    for (const game of casinoGames) assert.equal(lookup(game.id),lookup('fruit-slot'));
    assert.equal(lookup('loteria').name,'河畔娛樂城');
    assert.equal(parkLots.length,8);
    assert.deepEqual(parkTourIds,projects.slice(0,-1).map(p=>p.id));
    assert.equal(lookup('unplaced'),undefined);
    const bounds = item=>[0,1].map(i=>[Math.min(...item.shape.map(p=>p[i])),Math.max(...item.shape.map(p=>p[i]))]);
    for(const a of [lookup('space-crash')]) {
      assert(a.shape.every(([x,y])=>x>=0 && x<1536 && y>=0 && y<1536));
      for(const b of parkLots.filter(b=>b!==a)) {
        assert(bounds(a).some(([lo,hi],j)=>hi<bounds(b)[j][0] || lo>bounds(b)[j][1]),a.name+' overlaps '+b.name);
      }
    }
  } finally {
    projects.length=original;
    hook.deregister();
  }
});
