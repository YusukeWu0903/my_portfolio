import test from 'node:test';
import assert from 'node:assert/strict';
import ledger from '../public/print-ledger-demo/ledger.js';

const {seed, cents, amount, quote, cycle, period, eligible, bill} = ledger;
test('demo jobs are separate, with exact cent calculations',()=>{
  const a=seed(), b=seed();
  a.clients[0].name='changed';
  assert.notEqual(a.clients[0].name,b.clients[0].name);
  assert.equal(amount({fees:['0.1','0.20','3.00'].map(cents),qty:10}),3300);
  assert.throws(()=>cents('0.001'));
});
test('cutoff is inclusive, including December rollover and February',()=>{
  assert.equal(cycle('2026-12-15',15),'2026-12');
  assert.equal(cycle('2026-12-16',15),'2027-01');
  assert.deepEqual(period('2027-01',15),['2026-12-16','2027-01-15']);
  assert.deepEqual(period('2028-03',31),['2028-03-01','2028-03-31']);
  assert.deepEqual(period('2026-02',31),['2026-02-01','2026-02-28']);
});
test('batch excludes other customers, uncompleted jobs and double billing',()=>{
  const db=seed(new Date(2026,11,23));
  const list=()=>eligible(db,0,'2026-12').map(j=>j.id);
  assert.deepEqual(list(),[1012,1009]);
  for(const ids of [[],[1012,1012],[1012,1014],[1012,1016]]){
    assert.throws(()=>bill(db,0,'2026-12',ids));
    assert.deepEqual(list(),[1012,1009]);
  }
  bill(db,0,'2026-12',list());
  assert.equal(db.bills[0].amount,1160000);
  assert.deepEqual(list(),[]);
  assert.throws(()=>bill(db,0,'2026-12',[1012]));
});
test('trial rules use minimum and unit rounding without changing jobs',()=>{
  const db=seed();
  const before=structuredClone(db.jobs);
  assert.equal(quote(db.rules[0],2.5),212500);
  assert.equal(quote(db.rules[1],1500),252000);
  assert.equal(quote(db.rules[1],200),180000);
  db.rules[1].ceil=false;
  assert.equal(quote(db.rules[1],1500),189000);
  assert.deepEqual(db.jobs,before);
});
