import { create } from 'zustand';
import type { Character, CharacterMood } from '../types';
import { INITIAL_CHARACTERS, expToNextLevel } from '../constants/characters';
import * as repo from '../db/repository';

interface CharacterState {
  characters: Character[];
  activeCharacterId: string;
}

interface CharacterActions {
  unlockCharacter: (id: string) => void;
  setActiveCharacter: (id: string) => void;
  setMood: (id: string, mood: CharacterMood) => void;
  /** Add EXP to a character, handling level-ups. Returns true if leveled up. */
  addExp: (id: string, amount: number) => boolean;
  addFocusSeconds: (id: string, seconds: number) => void;
  setBuilding: (id: string, buildingId: string | null) => void;
  /** Reset all character state to initial values (called after data wipe) */
  resetStore: () => void;
  /** Load persisted data into the store (called once on app start) */
  hydrate: () => Promise<void>;
}

function persistCharacter(c: Character) {
  repo
    .saveCharacterState({
      id: c.id,
      level: c.level,
      exp: c.exp,
      mood: c.mood,
      isUnlocked: c.isUnlocked,
      totalFocusSeconds: c.totalFocusSeconds,
      currentBuildingId: c.currentBuildingId,
    })
    .catch(console.error);
}

export const useCharacterStore = create<CharacterState & CharacterActions>(
  (set, get) => ({
    characters: INITIAL_CHARACTERS,
    activeCharacterId: 'apprentice',

    unlockCharacter: (id) => {
      set((state) => ({
        characters: state.characters.map((c) =>
          c.id === id ? { ...c, isUnlocked: true } : c,
        ),
      }));
      const c = get().characters.find((c) => c.id === id);
      if (c) persistCharacter(c);
    },

    setActiveCharacter: (id) => {
      set({ activeCharacterId: id });
      repo.saveActiveCharacterId(id).catch(console.error);
    },

    setMood: (id, mood) => {
      set((state) => ({
        characters: state.characters.map((c) =>
          c.id === id ? { ...c, mood } : c,
        ),
      }));
      const c = get().characters.find((c) => c.id === id);
      if (c) persistCharacter(c);
    },

    addExp: (id, amount) => {
      let leveled = false;
      set((state) => ({
        characters: state.characters.map((c) => {
          if (c.id !== id) return c;
          let { exp, level } = c;
          exp += amount;
          while (exp >= expToNextLevel(level) && level < 50) {
            exp -= expToNextLevel(level);
            level += 1;
            leveled = true;
          }
          return {
            ...c,
            exp,
            level,
            expToNext: expToNextLevel(level),
            mood: leveled ? 'happy' : c.mood,
          };
        }),
      }));
      const c = get().characters.find((c) => c.id === id);
      if (c) persistCharacter(c);
      return leveled;
    },

    addFocusSeconds: (id, seconds) => {
      set((state) => ({
        characters: state.characters.map((c) =>
          c.id === id
            ? { ...c, totalFocusSeconds: c.totalFocusSeconds + seconds }
            : c,
        ),
      }));
      const c = get().characters.find((c) => c.id === id);
      if (c) persistCharacter(c);
    },

    setBuilding: (id, buildingId) => {
      set((state) => ({
        characters: state.characters.map((c) =>
          c.id === id ? { ...c, currentBuildingId: buildingId } : c,
        ),
      }));
      const c = get().characters.find((c) => c.id === id);
      if (c) persistCharacter(c);
    },

    resetStore: () => {
      set({ characters: INITIAL_CHARACTERS, activeCharacterId: 'apprentice' });
    },

    hydrate: async () => {
      const [charRows, activeId] = await Promise.all([
        repo.loadCharacterStates(),
        repo.loadActiveCharacterId(),
      ]);

      if (charRows.length > 0) {
        set((state) => ({
          characters: state.characters.map((c) => {
            const saved = charRows.find((r) => r.id === c.id);
            if (!saved) return c;
            return {
              ...c,
              level: saved.level,
              exp: saved.exp,
              expToNext: expToNextLevel(saved.level),
              mood: saved.mood,
              isUnlocked: saved.isUnlocked,
              totalFocusSeconds: saved.totalFocusSeconds,
              currentBuildingId: saved.currentBuildingId,
            };
          }),
        }));
      }

      if (activeId) {
        set({ activeCharacterId: activeId });
      }
    },
  }),
);
