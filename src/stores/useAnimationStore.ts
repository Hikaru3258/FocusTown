import { create } from 'zustand';

export interface CoinEarnEvent {
  id: number;
  amount: number;
}

export interface LevelUpEvent {
  id: number;
  characterId: string;
  characterName: string;
  newLevel: number;
}

interface AnimationState {
  coinEarnQueue: CoinEarnEvent[];
  levelUpQueue: LevelUpEvent[];
}

interface AnimationActions {
  triggerCoinEarn: (amount: number) => void;
  dismissCoinEarn: (id: number) => void;
  triggerLevelUp: (characterId: string, characterName: string, newLevel: number) => void;
  dismissLevelUp: (id: number) => void;
}

let _nextId = 1;

export const useAnimationStore = create<AnimationState & AnimationActions>((set) => ({
  coinEarnQueue: [],
  levelUpQueue: [],

  triggerCoinEarn: (amount) => {
    const event: CoinEarnEvent = { id: _nextId++, amount };
    set((s) => ({ coinEarnQueue: [...s.coinEarnQueue, event] }));
  },

  dismissCoinEarn: (id) => {
    set((s) => ({ coinEarnQueue: s.coinEarnQueue.filter((e) => e.id !== id) }));
  },

  triggerLevelUp: (characterId, characterName, newLevel) => {
    const event: LevelUpEvent = { id: _nextId++, characterId, characterName, newLevel };
    set((s) => ({ levelUpQueue: [...s.levelUpQueue, event] }));
  },

  dismissLevelUp: (id) => {
    set((s) => ({ levelUpQueue: s.levelUpQueue.filter((e) => e.id !== id) }));
  },
}));
