/**
 * Sound file registry and playback utility.
 *
 * Actual .wav / .mp3 files should be placed in `assets/sounds/`.
 * Until the assets exist, all calls are no-ops that log in DEV mode.
 * TODO: Replace placeholder — drop audio files into assets/sounds/ to enable
 */

import { Audio } from 'expo-av';

export type SoundKey =
  | 'timer_start'
  | 'timer_tick'
  | 'timer_complete'
  | 'coin_earn'
  | 'build'
  | 'levelup'
  | 'button_press'
  | 'purchase';

// Map of sound key → require() call.
// When assets are available, replace null with require('../../../assets/sounds/xxx.wav')
const SOUND_SOURCES: Record<SoundKey, number | null> = {
  timer_start: null,    // TODO: Replace placeholder — require('../../../assets/sounds/timer_start.wav')
  timer_tick: null,     // TODO: Replace placeholder — require('../../../assets/sounds/timer_tick.wav')
  timer_complete: null, // TODO: Replace placeholder — require('../../../assets/sounds/timer_complete.wav')
  coin_earn: null,      // TODO: Replace placeholder — require('../../../assets/sounds/coin_earn.wav')
  build: null,          // TODO: Replace placeholder — require('../../../assets/sounds/build.wav')
  levelup: null,        // TODO: Replace placeholder — require('../../../assets/sounds/levelup.wav')
  button_press: null,   // TODO: Replace placeholder — require('../../../assets/sounds/button_press.wav')
  purchase: null,       // TODO: Replace placeholder — require('../../../assets/sounds/purchase.wav')
};

// Cache of loaded Sound objects (lazy-loaded on first play)
const _cache: Partial<Record<SoundKey, Audio.Sound>> = {};

/**
 * Play a sound effect by key.
 * - Silently no-ops if the asset source is null (placeholder).
 * - Caches the Sound object for subsequent calls.
 */
export async function playSound(key: SoundKey, volume = 1.0): Promise<void> {
  const source = SOUND_SOURCES[key];
  if (source === null) {
    if (__DEV__) console.log(`[SE] ${key}`);
    return;
  }

  try {
    let sound = _cache[key];
    if (!sound) {
      const { sound: loaded } = await Audio.Sound.createAsync(source, {
        volume,
        shouldPlay: false,
      });
      _cache[key] = loaded;
      sound = loaded;
    }
    // Rewind and play
    await sound.setPositionAsync(0);
    await sound.setVolumeAsync(volume);
    await sound.playAsync();
  } catch (err) {
    if (__DEV__) console.warn(`[SE] playSound(${key}) failed:`, err);
  }
}

/** Release all cached sound objects (call on app unmount or significant GC event). */
export async function unloadAllSounds(): Promise<void> {
  const keys = Object.keys(_cache) as SoundKey[];
  await Promise.all(
    keys.map(async (k) => {
      try {
        await _cache[k]?.unloadAsync();
        delete _cache[k];
      } catch {
        // ignore
      }
    }),
  );
}
