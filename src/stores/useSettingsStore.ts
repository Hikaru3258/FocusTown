import { create } from 'zustand';
import * as repo from '../db/repository';

interface SettingsState {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  hapticEnabled: boolean;
}

interface SettingsActions {
  setFocusDuration: (v: number) => void;
  setShortBreakDuration: (v: number) => void;
  setLongBreakDuration: (v: number) => void;
  setSessionsUntilLongBreak: (v: number) => void;
  setSoundEnabled: (v: boolean) => void;
  setNotificationsEnabled: (v: boolean) => void;
  setHapticEnabled: (v: boolean) => void;
  /** Reset all settings to defaults (called after data wipe) */
  resetStore: () => void;
  /** Load persisted data into the store (called once on app start) */
  hydrate: () => Promise<void>;
}

const DEFAULTS: SettingsState = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
  soundEnabled: true,
  notificationsEnabled: true,
  hapticEnabled: true,
};

export const useSettingsStore = create<SettingsState & SettingsActions>((set) => ({
  ...DEFAULTS,

  setFocusDuration: (v) => {
    set({ focusDuration: v });
    repo.saveSetting('focusDuration', v).catch(console.error);
  },
  setShortBreakDuration: (v) => {
    set({ shortBreakDuration: v });
    repo.saveSetting('shortBreakDuration', v).catch(console.error);
  },
  setLongBreakDuration: (v) => {
    set({ longBreakDuration: v });
    repo.saveSetting('longBreakDuration', v).catch(console.error);
  },
  setSessionsUntilLongBreak: (v) => {
    set({ sessionsUntilLongBreak: v });
    repo.saveSetting('sessionsUntilLongBreak', v).catch(console.error);
  },
  setSoundEnabled: (v) => {
    set({ soundEnabled: v });
    repo.saveSetting('soundEnabled', v).catch(console.error);
  },
  setNotificationsEnabled: (v) => {
    set({ notificationsEnabled: v });
    repo.saveSetting('notificationsEnabled', v).catch(console.error);
  },
  setHapticEnabled: (v) => {
    set({ hapticEnabled: v });
    repo.saveSetting('hapticEnabled', v).catch(console.error);
  },

  resetStore: () => {
    set({ ...DEFAULTS });
  },

  hydrate: async () => {
    const saved = await repo.loadSettings();
    if (Object.keys(saved).length === 0) return;

    const num = (key: string, fallback: number) =>
      key in saved ? Number(saved[key]) : fallback;
    const bool = (key: string, fallback: boolean) =>
      key in saved ? saved[key] === 'true' : fallback;

    set({
      focusDuration: num('focusDuration', DEFAULTS.focusDuration),
      shortBreakDuration: num('shortBreakDuration', DEFAULTS.shortBreakDuration),
      longBreakDuration: num('longBreakDuration', DEFAULTS.longBreakDuration),
      sessionsUntilLongBreak: num('sessionsUntilLongBreak', DEFAULTS.sessionsUntilLongBreak),
      soundEnabled: bool('soundEnabled', DEFAULTS.soundEnabled),
      notificationsEnabled: bool('notificationsEnabled', DEFAULTS.notificationsEnabled),
      hapticEnabled: bool('hapticEnabled', DEFAULTS.hapticEnabled),
    });
  },
}));
