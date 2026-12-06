import { create } from 'zustand';
import type { TimerMode, TimerStatus, TimerSession } from '../types';
import * as repo from '../db/repository';

interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  /** Remaining seconds in the current session */
  remainingSeconds: number;
  /** Total seconds for the current mode (used to compute progress) */
  totalSeconds: number;
  /** How many focus sessions completed in the current day */
  completedSessions: number;
  /** Consecutive focus sessions since last long break */
  sessionsInCycle: number;
  /** History of completed sessions (current session) */
  sessionHistory: TimerSession[];
}

interface TimerActions {
  /** Set up the timer for a given mode and duration */
  initTimer: (mode: TimerMode, durationSeconds: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  /** Tick down by one second — called by useTimer hook */
  tick: () => void;
  /** Adjust remaining seconds by a delta (negative to subtract) */
  adjustRemaining: (delta: number) => void;
  /** Mark current session as complete and record history */
  completeSession: (coinsEarned: number) => void;
  setMode: (mode: TimerMode) => void;
  /** Reset all timer state to initial values (called after data wipe) */
  resetStore: () => void;
  /** Load persisted data into the store (called once on app start) */
  hydrate: () => Promise<void>;
}

export const useTimerStore = create<TimerState & TimerActions>((set, get) => ({
  mode: 'focus',
  status: 'idle',
  remainingSeconds: 25 * 60,
  totalSeconds: 25 * 60,
  completedSessions: 0,
  sessionsInCycle: 0,
  sessionHistory: [],

  initTimer: (mode, durationSeconds) =>
    set({
      mode,
      status: 'idle',
      remainingSeconds: durationSeconds,
      totalSeconds: durationSeconds,
    }),

  start: () => set({ status: 'running' }),
  pause: () => set({ status: 'paused' }),

  reset: () =>
    set((s) => ({
      status: 'idle',
      remainingSeconds: s.totalSeconds,
    })),

  tick: () =>
    set((s) => ({
      remainingSeconds: Math.max(0, s.remainingSeconds - 1),
    })),

  adjustRemaining: (delta) =>
    set((s) => ({
      remainingSeconds: Math.max(0, s.remainingSeconds + delta),
    })),

  completeSession: (coinsEarned) => {
    set((s) => {
      const session: TimerSession = {
        id: `${Date.now()}`,
        mode: s.mode,
        durationSeconds: s.totalSeconds,
        completedAt: Date.now(),
        coinsEarned,
      };
      const newSessions = s.mode === 'focus' ? s.sessionsInCycle + 1 : s.sessionsInCycle;
      const newCompleted = s.mode === 'focus' ? s.completedSessions + 1 : s.completedSessions;
      return {
        status: 'idle',
        remainingSeconds: 0,
        completedSessions: newCompleted,
        sessionsInCycle: s.mode === 'longBreak' ? 0 : newSessions,
        sessionHistory: [session, ...s.sessionHistory].slice(0, 50),
      };
    });
    // Persist stats + new session
    const s = get();
    const latest = s.sessionHistory[0];
    if (latest) repo.saveSession(latest).catch(console.error);
    repo.saveTimerStats(s.completedSessions, s.sessionsInCycle).catch(console.error);
  },

  setMode: (mode) => set({ mode }),

  resetStore: () =>
    set({
      mode: 'focus',
      status: 'idle',
      remainingSeconds: 25 * 60,
      totalSeconds: 25 * 60,
      completedSessions: 0,
      sessionsInCycle: 0,
      sessionHistory: [],
    }),

  hydrate: async () => {
    const [stats, history] = await Promise.all([
      repo.loadTimerStats(),
      repo.loadSessionHistory(50),
    ]);
    if (stats) {
      set({
        completedSessions: stats.completedSessions,
        sessionsInCycle: stats.sessionsInCycle,
      });
    }
    if (history.length > 0) {
      set({ sessionHistory: history });
    }
  },
}));
