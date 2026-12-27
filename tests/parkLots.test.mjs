import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
import { statSync } from 'node:fs';

test('casino and gallery each share one site, extra games never claim vacant land', async () => {
  // Next resolves extensionless imports. Apply equivalent resolution only here.
  const hook = registerHooks({resolve(id,context,next) {
    if(context.parentURL?.endsWith('.ts') && id.startsWith('.') && !id.endsWith('.ts')) return next(id+'.ts',context);
    return next(id,context);
  }});
  const {projects}=await import('../app/data/projects.ts');
  const original=projects.length;
  try {
    const dice = projects.find(p=>p.id==='jhandi-munda');
    assert.equal(dice.link,'https://casual-game-collection-liart.vercel.app/jhandi-munda');
    assert.ok(dice.casino && dice.playable);
    const dominoes = projects.find(p=>p.id==='dominoes');
    assert.equal(dominoes.link,'https://casual-game-collection-liart.vercel.app/dominoes');
    assert.ok(dominoes.casino && dominoes.playable);
    for (const id of ['teen-patti','seven-up-down','truco','rummy','buraco','hilo-joker','andar-bahar']) {
      const game=projects.find(p=>p.id===id);
      assert.ok(game?.casino && game.playable);
      assert.equal(game.link,'https://casual-game-collection-liart.vercel.app/'+id);
      assert.equal(game.icon,'/project-icons/casino/'+id+'.svg');
      assert.ok(game.casino.name && game.casino.tagline && game.imageAlt);
      for(const file of [game.icon,game.image]){
        assert.ok(statSync(new URL('../public'+file,import.meta.url)).size>0, file);
      }
      assert.equal(projects.filter(p=>p.id===id).length,1);
    }
    const gameCount = projects.filter(p=>p.casino).length;
    for(let n=1;n<=9;n++) projects.push({...dice,id:'game-'+n});
    projects.at(-1).icon=undefined;
    projects.push({...projects[0],id:'unplaced'});
    const {parkLots,casinoGames,shortcutIcon,galleryFloors,parkSiteId,parkTourIds}=await import('../app/explore/park/lots.ts');
    const lookup = id => parkLots.find(lot=>lot.project.id===parkSiteId(id));
    assert.deepEqual(galleryFloors.map(f=>f.id),['miffy','mimi','eris']);
    assert.equal(lookup('miffy'),lookup('mimi'));
    assert.equal(lookup('miffy'),lookup('eris'));
    assert.equal(lookup('miffy').x,1053);
    assert.equal(lookup('print-ledger').x,1357.5);
    assert.equal(casinoGames.length,gameCount+9);
    assert.equal(shortcutIcon(casinoGames.at(-1)),dice.image);
    assert.equal(shortcutIcon(dominoes),dominoes.icon);
    for (const game of casinoGames) assert.equal(lookup(game.id),lookup('fruit-slot'));
    assert.equal(lookup('loteria').name,'河畔娛樂城');
    const dawn = lookup('borrowed-dawn');
    assert.equal(dawn.project.id,'borrowed-dawn');
    assert.equal(dawn.name,'借來的明天');
    assert.ok(dawn.project.playable && dawn.project.caseStudy && !dawn.project.casino);
    assert.equal(parkLots.length,9);
    assert.deepEqual(parkTourIds,projects.slice(0,-1).map(p=>p.id));
    assert.equal(lookup('unplaced'),undefined);
    const bounds = item=>[0,1].map(i=>[Math.min(...item.shape.map(p=>p[i])),Math.max(...item.shape.map(p=>p[i]))]);
    assert.ok(lookup('jhandi-munda').centerY>1024, 'casino is across the river in the new district');
    for(const a of parkLots) {
      assert(a.shape.every(([x,y])=>x>=0 && x<1536 && y>=0 && y<1536));
      if (!a.project.casino && a!==dawn) continue;
      for(const b of parkLots.filter(b=>b!==a)) {
        assert(bounds(a).some(([lo,hi],j)=>hi<bounds(b)[j][0] || lo>bounds(b)[j][1]),a.name+' overlaps '+b.name);
      }
    }
  } finally {
    projects.length=original;
    hook.deregister();
  }
});
