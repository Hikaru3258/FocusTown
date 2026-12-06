import { create } from 'zustand';
import * as repo from '../db/repository';

interface EconomyState {
  coins: number;
  totalEarned: number;
  todayEarned: number;
  /** YYYY-MM-DD of the last daily reset — used to detect new day */
  dailyResetDate: string;
}

interface EconomyActions {
  addCoins: (amount: number) => void;
  /** Returns false if the balance is insufficient */
  spendCoins: (amount: number) => boolean;
  resetDailyStats: () => void;
  /** Reset all economy state to initial values (called after data wipe) */
  resetStore: () => void;
  /** Load persisted data into the store (called once on app start) */
  hydrate: () => Promise<void>;
}

export const useEconomyStore = create<EconomyState & EconomyActions>((set, get) => ({
  coins: 0,
  totalEarned: 0,
  todayEarned: 0,
  dailyResetDate: '',

  addCoins: (amount) => {
    set((state) => ({
      coins: state.coins + amount,
      totalEarned: state.totalEarned + amount,
      todayEarned: state.todayEarned + amount,
    }));
    const s = get();
    repo.saveEconomy(s.coins, s.totalEarned, s.todayEarned, s.dailyResetDate).catch(console.error);
  },

  spendCoins: (amount) => {
    const { coins } = get();
    if (coins < amount) return false;
    set((state) => ({ coins: state.coins - amount }));
    const s = get();
    repo.saveEconomy(s.coins, s.totalEarned, s.todayEarned, s.dailyResetDate).catch(console.error);
    return true;
  },

  resetDailyStats: () => {
    const today = repo.todayStr();
    set({ todayEarned: 0, dailyResetDate: today });
    const s = get();
    repo.saveEconomy(s.coins, s.totalEarned, 0, today).catch(console.error);
  },

  resetStore: () => {
    const today = repo.todayStr();
    set({ coins: 0, totalEarned: 0, todayEarned: 0, dailyResetDate: today });
  },

  hydrate: async () => {
    const row = await repo.loadEconomy();
    if (!row) return;

    const today = repo.todayStr();
    // Reset today's earnings if the date has changed
    const todayEarned = row.dailyResetDate === today ? row.todayEarned : 0;
    const dailyResetDate = today;

    set({ coins: row.coins, totalEarned: row.totalEarned, todayEarned, dailyResetDate });

    // Persist the reset if the day changed
    if (row.dailyResetDate !== today) {
      repo.saveEconomy(row.coins, row.totalEarned, 0, today).catch(console.error);
    }
  },
}));
