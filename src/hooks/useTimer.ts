import { useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useTimerStore } from '../stores/useTimerStore';
import { useEconomyStore } from '../stores/useEconomyStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useCharacterStore } from '../stores/useCharacterStore';
import { useAnimationStore } from '../stores/useAnimationStore';
import { haptics } from '../utils/haptics';
import { playSound } from '../utils/sounds';
import {
  COINS_PER_FOCUS_SESSION,
  COINS_PER_MINUTE_BONUS,
  STREAK_BONUS_MULTIPLIER,
  STREAK_BONUS_MAX,
  EXP_PER_SESSION,
} from '../constants/economy';
import type { TimerMode } from '../types';

/**
 * Core timer hook. Drives the countdown interval and handles:
 *   - auto-tick while status === 'running'
 *   - AppState background compensation
 *   - session completion → coins (50 base + streak) → EXP → mode switching
 *   - character unlock checks after session
 */
export function useTimer() {
  const {
    status,
    mode,
    remainingSeconds,
    totalSeconds,
    sessionsInCycle,
    completedSessions,
    tick,
    adjustRemaining,
    completeSession,
    initTimer,
    start,
    pause,
    reset,
  } = useTimerStore();

  const addCoins = useEconomyStore((s) => s.addCoins);
  const triggerCoinEarn = useAnimationStore((s) => s.triggerCoinEarn);
  const triggerLevelUp = useAnimationStore((s) => s.triggerLevelUp);
  const {
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    sessionsUntilLongBreak,
    hapticEnabled,
    soundEnabled,
  } = useSettingsStore();

  const { activeCharacterId, addExp, addFocusSeconds, unlockCharacter, characters } = useCharacterStore();

  // ── Countdown interval ──────────────────────────────────────
  useEffect(() => {
    if (status !== 'running') return;
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [status, tick]);

  // ── AppState background compensation ────────────────────────
  const backgroundTimeRef = useRef<number | null>(null);
  useEffect(() => {
    if (status !== 'running') return;

    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'background') {
        backgroundTimeRef.current = Date.now();
      } else if (next === 'active' && backgroundTimeRef.current !== null) {
        const elapsed = Math.floor((Date.now() - backgroundTimeRef.current) / 1000);
        backgroundTimeRef.current = null;
        if (elapsed > 0) adjustRemaining(-elapsed);
      }
    });

    return () => sub.remove();
  }, [status, adjustRemaining]);

  // ── Session completion ───────────────────────────────────────
  useEffect(() => {
    if (status !== 'running' || remainingSeconds > 0) return;

    // Coin calculation (focus sessions only)
    let coins = 0;
    if (mode === 'focus') {
      const baseMinutes = totalSeconds / 60;
      const extraMinutes = Math.max(0, baseMinutes - 25);
      const streakBonus = Math.min(
        sessionsInCycle * STREAK_BONUS_MULTIPLIER,
        STREAK_BONUS_MAX,
      );
      coins = Math.round(
        (COINS_PER_FOCUS_SESSION + extraMinutes * COINS_PER_MINUTE_BONUS) *
          (1 + streakBonus),
      );
    }

    completeSession(coins);

    // Track total focus time for the active character
    if (mode === 'focus') {
      addFocusSeconds(activeCharacterId, totalSeconds);
    }

    if (coins > 0) {
      addCoins(coins);
      triggerCoinEarn(coins);
      if (soundEnabled) playSound('coin_earn').catch(() => {});
    }

    // EXP for active character (always grant, regardless of coins)
    {
      const leveled = addExp(activeCharacterId, EXP_PER_SESSION);
      if (leveled) {
        // Read updated character state synchronously from the store
        const updatedChar = useCharacterStore
          .getState()
          .characters.find((c) => c.id === activeCharacterId);
        if (updatedChar) {
          triggerLevelUp(updatedChar.id, updatedChar.name, updatedChar.level);
          if (soundEnabled) playSound('levelup').catch(() => {});
        }
      }
    }

    if (hapticEnabled) haptics.success();
    if (soundEnabled) playSound('timer_complete').catch(() => {});

    // ── Character unlock checks ──────────────────────────────
    const newCompleted = mode === 'focus' ? completedSessions + 1 : completedSessions;
    if (mode === 'focus') {
      if (newCompleted >= 10) {
        const knight = characters.find((c) => c.id === 'knight');
        if (knight && !knight.isUnlocked) unlockCharacter('knight');
      }
      if (newCompleted >= 100) {
        const fairy = characters.find((c) => c.id === 'fairy');
        if (fairy && !fairy.isUnlocked) unlockCharacter('fairy');
      }
    }

    // ── Determine next mode ──────────────────────────────────
    const nextSessions = mode === 'focus' ? sessionsInCycle + 1 : sessionsInCycle;
    const nextMode: TimerMode =
      mode !== 'focus'
        ? 'focus'
        : nextSessions >= sessionsUntilLongBreak
        ? 'longBreak'
        : 'shortBreak';

    const durationMap: Record<TimerMode, number> = {
      focus: focusDuration * 60,
      shortBreak: shortBreakDuration * 60,
      longBreak: longBreakDuration * 60,
    };

    initTimer(nextMode, durationMap[nextMode]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, status]);

  // ── 1-minute warning sound ───────────────────────────────────
  const warnFiredRef = useRef(false);
  useEffect(() => {
    if (status === 'running' && mode === 'focus') {
      if (remainingSeconds <= 60 && !warnFiredRef.current) {
        warnFiredRef.current = true;
        if (soundEnabled) playSound('timer_tick').catch(() => {});
      } else if (remainingSeconds > 60) {
        warnFiredRef.current = false;
      }
    } else {
      warnFiredRef.current = false;
    }
  }, [remainingSeconds, status, mode, soundEnabled]);

  // ── Handlers ────────────────────────────────────────────────
  const handleStart = useCallback(() => {
    if (hapticEnabled) haptics.light();
    if (soundEnabled) playSound('timer_start').catch(() => {});
    start();
  }, [start, hapticEnabled, soundEnabled]);

  const handlePause = useCallback(() => {
    if (hapticEnabled) haptics.light();
    pause();
  }, [pause, hapticEnabled]);

  const handleReset = useCallback(() => {
    if (hapticEnabled) haptics.medium();
    reset();
  }, [reset, hapticEnabled]);

  const handleSkip = useCallback(() => {
    if (hapticEnabled) haptics.medium();
    const nextSessions = mode === 'focus' ? sessionsInCycle + 1 : sessionsInCycle;
    const nextMode: TimerMode =
      mode !== 'focus'
        ? 'focus'
        : nextSessions >= sessionsUntilLongBreak
        ? 'longBreak'
        : 'shortBreak';
    const durationMap: Record<TimerMode, number> = {
      focus: focusDuration * 60,
      shortBreak: shortBreakDuration * 60,
      longBreak: longBreakDuration * 60,
    };
    initTimer(nextMode, durationMap[nextMode]);
  }, [
    mode,
    sessionsInCycle,
    sessionsUntilLongBreak,
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    initTimer,
    hapticEnabled,
  ]);

  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;

  return {
    mode,
    status,
    remainingSeconds,
    totalSeconds,
    progress,
    completedSessions,
    onStart: handleStart,
    onPause: handlePause,
    onReset: handleReset,
    onSkip: handleSkip,
  };
}
