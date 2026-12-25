import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuayPlayer } from '../app/explore/quay/useQuayAudio.ts';

function fixture(t) {
  const contexts = [], states = [], requests = [];
  const page = Object.assign(new EventTarget(), { hidden: false });
  const tab = new EventTarget();
  const web = {
    document: page,
    window: tab,
    async fetch(url) {
      requests.push(url);
      return { ok: true, arrayBuffer: async () => url };
    },
    AudioContext: class {
      currentTime = 0;
      started = [];
      constructor() { contexts.push(this); }
      async resume() { this.state = 'running'; }
      async suspend() { this.state = 'suspended'; }
      async close() { this.state = 'closed'; }
      async decodeAudioData(data) { return data; }
      createGain() {
        return {
          gain: { setValueAtTime() {}, linearRampToValueAtTime() {} },
          connect() {}, disconnect() {},
        };
      }
      createBufferSource() {
        const sources = this.started;
        return {
          connect: node => node,
          disconnect() {},
          start() { sources.push(this); },
          stop() { this.stopped = true; this.onended?.(); },
        };
      }
    },
  };
  for (const [name, value] of Object.entries(web)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous);
      else delete globalThis[name];
    });
  }
  const player = createQuayPlayer(state => states.push(state));
  return { player, requests, states, contexts, page, tab };
}

test('quay audio only loads on toggle, loops once and debounces each sound separately', async t => {
  const { player, requests, contexts, states } = fixture(t);
  player.play('click');
  assert.equal(contexts.length, 0);
  assert.deepEqual(requests, []);
  const pending = player.toggle();
  assert.equal(states.at(-1).pending, true);
  await pending;
  const [ctx] = contexts;
  assert.deepEqual(states.at(-1), { active: true, pending: false, error: '' });
  assert.deepEqual(requests, ['afternoon', 'click', 'flip', 'bell'].map(k => '/quay/audio/' + k + '.mp3'));
  assert.equal(ctx.started[0].loop, true);
  player.play('flip');
  player.play('click');
  player.play('flip');
  ctx.currentTime = 0.25;
  player.play('flip');
  assert.deepEqual(ctx.started.map(s => s.buffer), [requests[0], requests[2], requests[1], requests[2]]);
  player.stop();
});

test('hidden tabs pause the loop and discard cues, while manual mute survives page restore', async t => {
  const { player, contexts, page, tab } = fixture(t);
  await player.toggle();
  const [ctx] = contexts;
  player.play('bell');
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(ctx.state, 'suspended');
  assert.equal(ctx.started[1].stopped, true);
  player.play('click');
  tab.dispatchEvent(new Event('pagehide'));
  page.hidden = false;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(ctx.state, 'suspended');
  tab.dispatchEvent(new Event('pageshow'));
  assert.equal(ctx.state, 'running');
  assert.equal(ctx.started.length, 2);
  await player.toggle();
  tab.dispatchEvent(new Event('pageshow'));
  player.play('flip');
  assert.equal(ctx.state, 'closed');
  assert.equal(ctx.started.length, 2);
});

test('cancelling a pending load and immediately reenabling cannot start an old loop', async t => {
  const { player, contexts, states } = fixture(t);
  const first = player.toggle();
  const mute = player.toggle();
  const latest = player.toggle();
  await Promise.all([first, mute, latest]);
  assert.equal(contexts[0].state, 'closed');
  assert.equal(contexts[0].started.length, 0);
  assert.equal(contexts[1].started.length, 1);
  assert.equal(states.at(-1).active, true);
  player.stop();
});

test('a failed request closes the session and leaves a fresh toggle available', async t => {
  const { player, states, contexts } = fixture(t);
  const healthy = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false });
  await player.toggle();
  assert.equal(contexts[0].state, 'closed');
  assert.equal(states.at(-1).active, false);
  assert.ok(states.at(-1).error);
  globalThis.fetch = healthy;
  await player.toggle();
  assert.equal(contexts[1].started.length, 1);
  assert.equal(states.at(-1).error, '');
  player.stop();
});
