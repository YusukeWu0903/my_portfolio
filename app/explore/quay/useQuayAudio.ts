'use client';

import { useEffect, useState } from 'react';

const volume = { afternoon: 0.22, click: 0.30, flip: 0.23, bell: 0.17 };
type Track = keyof typeof volume;
type Cue = Exclude<Track, 'afternoon'>;
const cooldown = { click: 0.08, flip: 0.24, bell: 3 };
const silent = { active: false, pending: false, error: '' };
const noop = () => {};

async function load(context: AudioContext, track: Track, signal: AbortSignal) {
  const response = await fetch('/quay/audio/' + track + '.mp3', { signal });
  if (!response.ok) throw new Error('Missing audio: ' + track);
  return context.decodeAudioData(await response.arrayBuffer());
}

// Only a user gesture creates a session. Its abort signal also owns all page
// listeners, so an earlier load or a restored page cannot undo a later mute.
export function createQuayPlayer(report: (state: typeof silent) => void) {
  let session: AbortController | null = null;
  let playCue: (cue: Cue) => void = noop;

  function stop(error = '') {
    session?.abort();
    session = null;
    playCue = noop;
    report({ ...silent, error });
  }

  async function toggle() {
    if (session) return stop();
    const owner = new AbortController();
    const { signal } = owner;
    session = owner;
    report({ active: true, pending: true, error: '' });
    const fail = () => {
      if (!signal.aborted) stop('聲音未能啟動，請再按一次聲音鍵。');
    };

    try {
      const context = new AudioContext();
      signal.addEventListener('abort', () => { void context.close().catch(noop); });
      const effects = new Set<AudioBufferSourceNode>();
      let away = false;
      function visibility(event: Event) {
        if (event.type === 'pagehide') away = true;
        if (event.type === 'pageshow') away = false;
        if (away || document.hidden) {
          // Don't replay the tail of a click or a station bell on return.
          for (const source of effects) source.stop();
          effects.clear();
          void context.suspend().catch(fail);
        } else {
          void context.resume().catch(fail);
        }
      }
      document.addEventListener('visibilitychange', visibility, { signal });
      window.addEventListener('pagehide', visibility, { signal });
      window.addEventListener('pageshow', visibility, { signal });

      // Resume in the click handler, before the first await, for mobile Safari.
      const [, afternoon, click, flip, bell] = await Promise.all([
        context.resume(),
        load(context, 'afternoon', signal),
        load(context, 'click', signal),
        load(context, 'flip', signal),
        load(context, 'bell', signal),
      ]);
      if (signal.aborted) return;
      const buffers = { afternoon, click, flip, bell };
      function start(track: Track) {
        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = buffers[track];
        source.connect(gain).connect(context.destination);
        if (track === 'afternoon') {
          source.loop = true;
          gain.gain.setValueAtTime(0, context.currentTime);
          gain.gain.linearRampToValueAtTime(volume.afternoon, context.currentTime + 0.35);
        } else {
          gain.gain.value = volume[track];
          effects.add(source);
          source.onended = () => {
            effects.delete(source);
            source.disconnect();
            gain.disconnect();
          };
        }
        source.start();
      }

      const last = { click: -Infinity, flip: -Infinity, bell: -Infinity };
      playCue = cue => {
        if (away || document.hidden || context.state !== 'running') return;
        if (context.currentTime - last[cue] < cooldown[cue]) return;
        last[cue] = context.currentTime;
        start(cue);
      };
      start('afternoon');
      report({ active: true, pending: false, error: '' });
    } catch {
      fail();
    }
  }

  return { toggle, stop, play: (cue: Cue) => playCue(cue) };
}

export function useQuayAudio(enabled: boolean) {
  const [state, setState] = useState(silent);
  const [player] = useState(() => createQuayPlayer(setState));
  useEffect(() => {
    if (enabled) return () => player.stop();
  }, [enabled, player]);
  return enabled
    ? { ...state, toggle: player.toggle, play: player.play }
    : { ...silent, toggle: noop, play: noop };
}
