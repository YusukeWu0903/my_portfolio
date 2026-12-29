import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { projects } from '../app/data/projects.ts';
import { varietyGames } from '../app/data/variety.ts';
import { venues } from '../app/explore/quay/venues.ts';

// Match the extensionless TypeScript imports used by Next.
const hook = registerHooks({ resolve(id, context, next) {
  return next(context.parentURL?.endsWith('.ts') && id.startsWith('.') && !id.endsWith('.ts')
    ? id + '.ts' : id, context);
}});
const { searchQuay, discover } = await import('../app/explore/quay/search.ts');
hook.deregister();
const ids = query => searchQuay(query).map(item => item.id);

test('the label on every quay building resolves to its postcard', () => {
  for (const [site, name] of venues) assert.ok(ids(name).includes(site), name);
  for (const word of ['六角戰棋', '六角', '戰棋', '邊境集結', '雨夜商店街', '王國戰記', 'Hex Grid', 'HEX-GRID', 'HD-2D', 'ＨＤ２Ｄ', ' Godot 4 ']) {
    assert.deepEqual(ids(word), ['hex-grid'], word);
  }
  assert.deepEqual(ids('工具園區'), ['material-library', 'pivotlens', 'print-ledger']);
  assert.deepEqual(ids('遊戲開發'), ['visual-novel', 'hex-grid', 'variety', 'borrowed-dawn']);
  for (const term of ['借來的明天', 'Borrowed Dawn', '骰子構築', '開發手記']) assert.deepEqual(ids(term), ['borrowed-dawn']);
  assert.deepEqual(ids('選股app'), ['pivotlens']);
});

test('multi-project buildings keep the right floor, game or studio target', () => {
  assert.deepEqual(ids('角色館'), ['miffy', 'mimi', 'eris']);
  assert.deepEqual(ids('２Ｆ'), ['mimi']);
  assert.deepEqual(ids('3樓'), ['eris']);
  assert.deepEqual(ids('娛樂城'), projects.filter(p => p.casino).map(p => p.id));
  assert.deepEqual(ids('C#'), ['fruit-slot']);
  for (const game of varietyGames) {
    assert.deepEqual(ids(game.title), ['variety']);
    assert.ok(searchQuay(game.title)[0].subtitle.includes(game.title));
  }
});

test('empty, mistyped and unplaced results stay distinct', () => {
  assert.deepEqual(ids('強棒出級'), []);
  assert.deepEqual(ids('-'), []);
  assert.deepEqual(ids('倒水遊戲'), []);
  assert.deepEqual(ids('  '), ids(''));
  assert.equal(ids('').length, new Set(ids('')).size);
  assert.ok(!ids('').includes('water-sort'));
});

const matches = query => discover(query).map(item=>item.id);

test('the enhanced index matches intent without altering the legacy search', () => {
  for(const [keyword,id] of Object.entries({'股票':'pivotlens','音效':'material-library','３Ｄ':'hex-grid','小遊戲':'variety','拉霸':'fruit-slot','２Ｆ':'mimi','估價':'print-ledger'})) {
    assert.ok(matches(keyword).includes(id), keyword);
  }
  assert.deepEqual(matches('代表作').sort(), projects.filter(p=>p.featured).map(p=>p.id).sort());
  assert.deepEqual(ids('代表作'), []);
  assert.deepEqual(matches('water-sort'), []);
  assert.deepEqual(matches('倒水'), []);
  assert.deepEqual(matches('C#'), ids('C#'));
  for(const key of ['音效','角色館','試玩','代表作','遊戲','']) {
    const found=matches(key);
    assert.equal(new Set(found).size,found.length);
    assert.deepEqual(found.slice(0,ids(key).length),ids(key));
  }
});

test('both campaigns and the anime style lead to the same venue', () => {
  for(const key of ['王道動漫風','雨夜商店街','邊境集結','都市獵妖']) {
    assert.deepEqual(matches(key), ['hex-grid']);
  }
});
