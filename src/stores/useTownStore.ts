import { create } from 'zustand';
import type { Building } from '../types';
import { INITIAL_BUILDINGS } from '../constants/buildings';
import {
  IDLE_COINS_PER_HOUR,
  IDLE_BUILDING_BONUS,
  IDLE_MAX_HOURS,
} from '../constants/economy';
import * as repo from '../db/repository';

interface TownState {
  buildings: Building[];
  /** Unix timestamp of last idle reward calculation */
  lastIdleAt: number;
}

export interface IdleRewardPreview {
  totalCoins: number;
  buildingBonus: number;
  hours: number;
}

interface TownActions {
  unlockBuilding: (id: string) => void;
  upgradeBuilding: (id: string) => void;
  /** Preview idle coins without updating state. Returns null if < 6 min elapsed. */
  previewIdleReward: () => IdleRewardPreview | null;
  /** Calculate idle coins since lastIdleAt, reset the clock, return total earned. */
  collectIdleCoins: () => number;
  resetLastIdleAt: () => void;
  getBuildingById: (id: string) => Building | undefined;
  /** Reset all town state to initial values (called after data wipe) */
  resetStore: () => void;
  /** Load persisted data into the store (called once on app start) */
  hydrate: () => Promise<void>;
}

export const useTownStore = create<TownState & TownActions>((set, get) => ({
  buildings: INITIAL_BUILDINGS,
  lastIdleAt: Date.now(),

  unlockBuilding: (id) => {
    set((state) => ({
      buildings: state.buildings.map((b) =>
        b.id === id ? { ...b, isUnlocked: true, level: 1 } : b,
      ),
    }));
    repo.saveBuildingState(id, true, 1).catch(console.error);
  },

  upgradeBuilding: (id) => {
    set((state) => ({
      buildings: state.buildings.map((b) =>
        b.id === id && b.level < b.maxLevel ? { ...b, level: b.level + 1 } : b,
      ),
    }));
    const b = get().buildings.find((b) => b.id === id);
    if (b) repo.saveBuildingState(id, b.isUnlocked, b.level).catch(console.error);
  },

  previewIdleReward: () => {
    const { buildings, lastIdleAt } = get();
    const elapsedHours = Math.min(
      (Date.now() - lastIdleAt) / 3_600_000,
      IDLE_MAX_HOURS,
    );

    if (elapsedHours < 0.1) return null;

    const unlockedCount = buildings.filter((b) => b.isUnlocked && b.level > 0).length;
    const basePerHour = IDLE_COINS_PER_HOUR + IDLE_BUILDING_BONUS * unlockedCount;
    const buildingBonusPerHour = buildings
      .filter((b) => b.isUnlocked && b.level > 0)
      .reduce((sum, b) => sum + (b.effects.idleCoinBonus ?? 0) * b.level, 0);

    const totalCoins = Math.floor((basePerHour + buildingBonusPerHour) * elapsedHours);
    const buildingBonus = Math.floor(buildingBonusPerHour * elapsedHours);

    return { totalCoins, buildingBonus, hours: elapsedHours };
  },

  collectIdleCoins: () => {
    const { buildings, lastIdleAt } = get();
    const elapsedHours = Math.min(
      (Date.now() - lastIdleAt) / 3_600_000,
      IDLE_MAX_HOURS,
    );

    if (elapsedHours < 0.1) {
      return 0;
    }

    const unlockedCount = buildings.filter((b) => b.isUnlocked && b.level > 0).length;
    const basePerHour = IDLE_COINS_PER_HOUR + IDLE_BUILDING_BONUS * unlockedCount;
    const buildingBonus = buildings
      .filter((b) => b.isUnlocked && b.level > 0)
      .reduce((sum, b) => sum + (b.effects.idleCoinBonus ?? 0) * b.level, 0);

    const total = (basePerHour + buildingBonus) * elapsedHours;
    const now = Date.now();
    set({ lastIdleAt: now });
    repo.saveTownState(now).catch(console.error);
    return Math.floor(total);
  },

  resetLastIdleAt: () => {
    const now = Date.now();
    set({ lastIdleAt: now });
    repo.saveTownState(now).catch(console.error);
  },

  getBuildingById: (id) => get().buildings.find((b) => b.id === id),

  resetStore: () => {
    set({ buildings: INITIAL_BUILDINGS, lastIdleAt: Date.now() });
  },

  hydrate: async () => {
    const [buildingRows, townState] = await Promise.all([
      repo.loadBuildingStates(),
      repo.loadTownState(),
    ]);

    if (buildingRows.length > 0) {
      // Merge persisted unlock/level data into the static building definitions
      set((state) => ({
        buildings: state.buildings.map((b) => {
          const saved = buildingRows.find((r) => r.id === b.id);
          if (!saved) return b;
          return { ...b, isUnlocked: saved.isUnlocked, level: saved.level };
        }),
      }));
    }

    if (townState) {
      set({ lastIdleAt: townState.lastIdleAt });
    }
  },
}));
