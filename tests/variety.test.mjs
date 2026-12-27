import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { varietyGames } from '../app/data/variety.ts';
import { projects } from '../app/data/projects.ts';
import { venues } from '../app/explore/quay/venues.ts';

test('six public weekend games share the sixth venue, separate from the casino', () => {
  assert.equal(venues.length, 9);
  assert.equal(venues[5][0], 'variety');
  assert.deepEqual(varietyGames.map(game => game.id), [
    'baseball', 'quiz-bingo', 'demon-notes', 'memory-match', 'shuffleboard', 'egg-farm',
  ]);
  const casino = new Set(projects.filter(p => p.casino).map(p => p.id));
  for (const game of varietyGames) {
    assert.ok(game.title && game.pitch);
    assert.ok(!casino.has(game.id));
    assert.equal(game.href, '/studio/' + game.id + '.html');
    assert.equal(game.image, '/project-previews/variety/' + game.id + '.webp');
  }
});

test('every studio card has a real screenshot and a standalone entry', () => {
  const read = path => readFileSync(new URL('../public' + path, import.meta.url));
  for (const game of varietyGames) {
    const image = read(game.image);
    assert.equal(image.toString('ascii', 0, 4), 'RIFF', game.image);
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', game.image);
    const html = read(game.href).toString('utf8');
    assert.match(html, /<script\b/i, game.href);
    assert.doesNotMatch(html, /https?:\/\/(?:localhost|127\.0\.0\.1)\b/i, game.href);
    assert.ok(html.includes('href="/variety"') && html.includes('./play/' + game.id + '.html'),game.href);
    const frame = read('/studio/play/' + game.id + '.html').toString('utf8');
    assert.ok(frame.includes('./' + game.id + '.mjs'));
    assert.doesNotMatch(frame, /data-preview-development|\/dist\//);
    const bundle = read('/studio/play/' + game.id + '.mjs').toString('utf8');
    // A bingo answer is literally ".xlsx". Guard paths and non-trial data instead.
    const privateRef = /weekendVarietyHost|previewDevelopment|String\d{6,}|\/data-tables\/|\.openingDate\b/.exec(bundle);
    assert.equal(privateRef?.[0], undefined, game.href);
  }
});
