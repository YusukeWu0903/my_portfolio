import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projects } from '../app/data/projects.ts';
import { venues } from '../app/explore/quay/venues.ts';
import { dawnLog, campaignPath } from '../app/data/borrowedDawn.ts';

test('Borrowed Dawn has its own ninth stop without replacing a previous venue', () => {
  assert.deepEqual(venues.map(item=>item[0]), [
    'material-library','pivotlens','print-ledger','visual-novel','hex-grid','variety','fruit-slot','miffy','borrowed-dawn',
  ]);
  const [project, duplicate] = projects.filter(p=>p.id === 'borrowed-dawn');
  assert.ok(!duplicate && project.featured && project.playable && !project.casino);
  assert.equal(project.caseStudy, '/projects/borrowed-dawn');
  assert.equal(project.link, 'https://borrowed-dawn.vercel.app/?lang=zh');
  assert.equal(new URL(campaignPath,project.link).pathname, '/campaign.html');
  const map = JSON.parse(readFileSync(new URL('../app/explore/garden/world.json',import.meta.url)));
  assert.equal(map.solids.filter(item=>item.name === project.id).length, 1);
});

test('developer notebook has dated decisions, verifiable experiments and real screens',()=>{
  assert.ok(dawnLog.length >= 7);
  assert.equal(new Set(dawnLog.map(e=>e.id)).size,dawnLog.length);
  assert.deepEqual(dawnLog.map(e=>e.day),dawnLog.map(e=>e.day).sort());
  assert.ok(dawnLog.some(e=>e.id==='first-roll'&&e.screens.length===2));
  for (const entry of dawnLog){
    assert.ok([entry.discovery,entry.decision,entry.implementation,entry.experiment].every(x=>x.length>10));
    assert.doesNotMatch(JSON.stringify(entry),/127\.0\.0\.1|D:\/|C:\/|github\.com|request_user_input/i);
    for(const screen of entry.screens) {
      const image=readFileSync(new URL('../public/project-previews/borrowed-dawn/'+screen.file+'.webp',import.meta.url));
      assert.equal(image.toString('ascii',8,12),'WEBP');
    }
  }
});
