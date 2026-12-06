// ============================================================
// Timer Types
// ============================================================

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface TimerSession {
  id: string;
  mode: TimerMode;
  durationSeconds: number;
  completedAt: number; // Unix timestamp
  coinsEarned: number;
}

// ============================================================
// Town Types
// ============================================================

export type BuildingId = string;

export type BuildingCategory = 'residential' | 'commercial' | 'special' | 'decoration';

export interface BuildingEffects {
  /** Extra coins per hour (added to idle reward) */
  idleCoinBonus?: number;
  /** EXP bonus multiplier, e.g. 0.05 = +5% */
  expBonus?: number;
  /** Character ID to unlock when this building is purchased */
  unlockCharacter?: string;
  /** Additional building IDs that become available */
  unlockBuilding?: string[];
}

export interface Building {
  id: BuildingId;
  name: string;
  description: string;
  category: BuildingCategory;
  level: number;
  maxLevel: number;
  unlockCost: number;
  upgradeCost: number;
  /** Build time in seconds (0 = instant) */
  buildTime: number;
  position: { x: number; y: number };
  isUnlocked: boolean;
  idleCoinsPerHour: number;
  effects: BuildingEffects;
}

// ============================================================
// Character Types
// ============================================================

export type CharacterId = string;

export type CharacterMood = 'happy' | 'neutral' | 'tired' | 'sleeping';

export interface Character {
  id: CharacterId;
  name: string;
  title: string;
  description: string;
  level: number;       // 1〜50
  exp: number;
  expToNext: number;
  mood: CharacterMood;
  isUnlocked: boolean;
  unlockCost: number;
  unlockCondition: string;
  currentBuildingId: BuildingId | null;
  totalFocusSeconds: number;
}

// ============================================================
// Economy Types
// ============================================================

export interface EconomyState {
  coins: number;
  totalCoinsEarned: number;
  totalCoinsSpent: number;
}

// ============================================================
// Achievement Types
// ============================================================

export type AchievementId = string;

export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
  isUnlocked: boolean;
  unlockedAt: number | null;
  rewardCoins: number;
  condition: {
    type: 'totalFocusMinutes' | 'sessionCount' | 'streak' | 'coinsEarned';
    value: number;
  };
}

// ============================================================
// Settings Types
// ============================================================

export interface AppSettings {
  focusDurationMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  notificationsEnabled: boolean;
}

// ============================================================
// Shop Types
// ============================================================

export type ShopItemType = 'character' | 'building' | 'decoration';

export interface ShopItem {
  id: string;
  type: ShopItemType;
  name: string;
  description: string;
  price: number;
  isPurchased: boolean;
  emoji: string;
  category: BuildingCategory | 'character';
  effects?: BuildingEffects;
}
