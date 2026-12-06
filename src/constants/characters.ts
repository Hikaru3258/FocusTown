import type { Character } from '../types';

/** EXP required to reach the next level from the given level */
export function expToNextLevel(level: number): number {
  return level * 50;
}

export const INITIAL_CHARACTERS: Character[] = [
  {
    id: 'apprentice',
    name: 'ルナ',
    title: '見習い魔法使い',
    description: 'まちにやってきた見習い魔法使い。魔法の修行中。',
    level: 1,
    exp: 0,
    expToNext: expToNextLevel(1),
    mood: 'neutral',
    isUnlocked: true,
    unlockCost: 0,
    unlockCondition: '最初から仲間',
    currentBuildingId: null,
    totalFocusSeconds: 0,
  },
  {
    id: 'knight',
    name: 'レオ',
    title: '新米騎士',
    description: 'まちを守る新米騎士。鍛錬を欠かさない。',
    level: 1,
    exp: 0,
    expToNext: expToNextLevel(1),
    mood: 'neutral',
    isUnlocked: false,
    unlockCost: 0,
    unlockCondition: '累計10セッション完了',
    currentBuildingId: null,
    totalFocusSeconds: 0,
  },
  {
    id: 'merchant',
    name: 'ポポ',
    title: '旅の商人',
    description: 'いろんなまちをめぐる旅の商人。交渉が得意。',
    level: 1,
    exp: 0,
    expToNext: expToNextLevel(1),
    mood: 'neutral',
    isUnlocked: false,
    unlockCost: 0,
    unlockCondition: 'ショップで初めて購入',
    currentBuildingId: null,
    totalFocusSeconds: 0,
  },
  {
    id: 'scholar',
    name: 'ミア',
    title: '街の学者',
    description: '知識を愛する学者。図書館で本を読んでいることが多い。',
    level: 1,
    exp: 0,
    expToNext: expToNextLevel(1),
    mood: 'neutral',
    isUnlocked: false,
    unlockCost: 0,
    unlockCondition: '図書館を建設',
    currentBuildingId: null,
    totalFocusSeconds: 0,
  },
  {
    id: 'blacksmith',
    name: 'ガルド',
    title: '鍛冶職人',
    description: '腕利きの鍛冶職人。鍛冶屋を建てると仲間になる。',
    level: 1,
    exp: 0,
    expToNext: expToNextLevel(1),
    mood: 'neutral',
    isUnlocked: false,
    unlockCost: 0,
    unlockCondition: '鍛冶屋を建設',
    currentBuildingId: null,
    totalFocusSeconds: 0,
  },
  {
    id: 'fairy',
    name: 'ティナ',
    title: '森の妖精',
    description: '森から迷い込んだ妖精。集中の達人を認めて現れる。',
    level: 1,
    exp: 0,
    expToNext: expToNextLevel(1),
    mood: 'neutral',
    isUnlocked: false,
    unlockCost: 0,
    unlockCondition: '累計100セッション完了',
    currentBuildingId: null,
    totalFocusSeconds: 0,
  },
];

export const CHARACTER_EMOJIS: Record<string, string> = {
  apprentice: '🧙',
  knight: '⚔️',
  merchant: '🧳',
  scholar: '📖',
  blacksmith: '🔨',
  fairy: '🧚',
};

export const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊',
  neutral: '😐',
  tired: '😓',
  sleeping: '😴',
};

export const CHARACTER_SPRITES: Record<string, number> = {
  apprentice: require('../../assets/sprites/characters/luna.png'),
  knight:     require('../../assets/sprites/characters/leo.png'),
  merchant:   require('../../assets/sprites/characters/popo.png'),
  scholar:    require('../../assets/sprites/characters/mia.png'),
  blacksmith: require('../../assets/sprites/characters/gard.png'),
  fairy:      require('../../assets/sprites/characters/tina.png'),
};
