/**
 * Background music manager hook.
 *
 * Loads bgm_town.mp3 (looping) and plays/pauses it based on:
 *  - soundEnabled setting
 *  - app foreground/background state
 *
 * TODO: Replace placeholder — add assets/sounds/bgm_town.mp3 to enable BGM
 */

import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { Audio } from 'expo-av';

// TODO: Replace placeholder — const BGM_SOURCE = require('../../assets/sounds/bgm_town.mp3');
const BGM_SOURCE: null = null;

/** Volume for the town BGM (0–1). */
const BGM_VOLUME = 0.35;

/**
 * Mount once at the app root. Manages the looping town BGM.
 * @param soundEnabled  from useSettingsStore
 */
export function useBgm(soundEnabled: boolean) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const isPlayingRef = useRef(false);

  // Load BGM on mount
  useEffect(() => {
    if (BGM_SOURCE === null) {
      if (__DEV__) console.log('[BGM] bgm_town.mp3 not yet available (placeholder)');
      return;
    }

    let mounted = true;
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: false,
      staysActiveInBackground: false,
    }).catch(() => {});

    Audio.Sound.createAsync(
      BGM_SOURCE,
      { isLooping: true, volume: BGM_VOLUME, shouldPlay: false },
    ).then(({ sound }) => {
      if (!mounted) {
        sound.unloadAsync().catch(() => {});
        return;
      }
      soundRef.current = sound;
      if (soundEnabled) {
        sound.playAsync().catch(() => {});
        isPlayingRef.current = true;
      }
    }).catch((err) => {
      if (__DEV__) console.warn('[BGM] load failed:', err);
    });

    return () => {
      mounted = false;
      soundRef.current?.unloadAsync().catch(() => {});
      soundRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Play/pause when soundEnabled changes
  useEffect(() => {
    const sound = soundRef.current;
    if (!sound) return;
    if (soundEnabled && !isPlayingRef.current) {
      sound.playAsync().catch(() => {});
      isPlayingRef.current = true;
    } else if (!soundEnabled && isPlayingRef.current) {
      sound.pauseAsync().catch(() => {});
      isPlayingRef.current = false;
    }
  }, [soundEnabled]);

  // Pause BGM when app goes to background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      const sound = soundRef.current;
      if (!sound || !soundEnabled) return;
      if (state === 'background') {
        sound.pauseAsync().catch(() => {});
        isPlayingRef.current = false;
      } else if (state === 'active' && !isPlayingRef.current) {
        sound.playAsync().catch(() => {});
        isPlayingRef.current = true;
      }
    });
    return () => sub.remove();
  }, [soundEnabled]);
}
