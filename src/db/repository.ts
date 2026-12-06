/**
 * Repository — typed read/write functions for every persisted domain.
 * All functions are fire-safe: they check getDb() and silently no-op if
 * the database isn't ready yet (prevents crashes during cold-start races).
 */

import { getDb } from './schema';
import type { TimerSession, CharacterMood, TimerMode } from '../types';

// ─── helpers ────────────────────────────────────────────────────────────────

function db() {
  try {
    return getDb();
  } catch {
    return null;
  }
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
}

// ─── Economy ────────────────────────────────────────────────────────────────

export interface EconomyRow {
  coins: number;
  totalEarned: number;
  todayEarned: number;
  dailyResetDate: string;
}

export async function loadEconomy(): Promise<EconomyRow | null> {
  const d = db();
  if (!d) return null;
  const row = await d.getFirstAsync<{
    coins: number;
    total_earned: number;
    today_earned: number;
    daily_reset_date: string;
  }>('SELECT coins, total_earned, today_earned, daily_reset_date FROM economy WHERE id = 1');
  if (!row) return null;
  return {
    coins: row.coins,
    totalEarned: row.total_earned,
    todayEarned: row.today_earned,
    dailyResetDate: row.daily_reset_date,
  };
}

export async function saveEconomy(
  coins: number,
  totalEarned: number,
  todayEarned: number,
  dailyResetDate: string,
): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO economy (id, coins, total_earned, today_earned, daily_reset_date)
     VALUES (1, ?, ?, ?, ?)`,
    [coins, totalEarned, todayEarned, dailyResetDate],
  );
}

// ─── Timer ──────────────────────────────────────────────────────────────────

export interface TimerStatsRow {
  completedSessions: number;
  sessionsInCycle: number;
}

export async function loadTimerStats(): Promise<TimerStatsRow | null> {
  const d = db();
  if (!d) return null;
  const row = await d.getFirstAsync<{
    completed_sessions: number;
    sessions_in_cycle: number;
  }>('SELECT completed_sessions, sessions_in_cycle FROM timer_stats WHERE id = 1');
  if (!row) return null;
  return {
    completedSessions: row.completed_sessions,
    sessionsInCycle: row.sessions_in_cycle,
  };
}

export async function saveTimerStats(
  completedSessions: number,
  sessionsInCycle: number,
): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO timer_stats (id, completed_sessions, sessions_in_cycle)
     VALUES (1, ?, ?)`,
    [completedSessions, sessionsInCycle],
  );
}

export async function loadSessionHistory(limit = 50): Promise<TimerSession[]> {
  const d = db();
  if (!d) return [];
  const rows = await d.getAllAsync<{
    id: string;
    mode: TimerMode;
    duration_seconds: number;
    completed_at: number;
    coins_earned: number;
  }>(
    'SELECT id, mode, duration_seconds, completed_at, coins_earned FROM timer_sessions ORDER BY completed_at DESC LIMIT ?',
    [limit],
  );
  return rows.map((r) => ({
    id: r.id,
    mode: r.mode,
    durationSeconds: r.duration_seconds,
    completedAt: r.completed_at,
    coinsEarned: r.coins_earned,
  }));
}

export async function saveSession(session: TimerSession): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO timer_sessions (id, mode, duration_seconds, completed_at, coins_earned)
     VALUES (?, ?, ?, ?, ?)`,
    [
      session.id,
      session.mode,
      session.durationSeconds,
      session.completedAt,
      session.coinsEarned,
    ],
  );
}

// ─── Town ───────────────────────────────────────────────────────────────────

export interface BuildingStateRow {
  id: string;
  isUnlocked: boolean;
  level: number;
}

export async function loadBuildingStates(): Promise<BuildingStateRow[]> {
  const d = db();
  if (!d) return [];
  const rows = await d.getAllAsync<{
    id: string;
    is_unlocked: number;
    level: number;
  }>('SELECT id, is_unlocked, level FROM buildings');
  return rows.map((r) => ({
    id: r.id,
    isUnlocked: r.is_unlocked === 1,
    level: r.level,
  }));
}

export async function saveBuildingState(
  id: string,
  isUnlocked: boolean,
  level: number,
): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO buildings (id, is_unlocked, level) VALUES (?, ?, ?)`,
    [id, isUnlocked ? 1 : 0, level],
  );
}

export async function loadTownState(): Promise<{ lastIdleAt: number } | null> {
  const d = db();
  if (!d) return null;
  const row = await d.getFirstAsync<{ last_idle_at: number }>(
    'SELECT last_idle_at FROM town_state WHERE id = 1',
  );
  if (!row) return null;
  return { lastIdleAt: row.last_idle_at };
}

export async function saveTownState(lastIdleAt: number): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO town_state (id, last_idle_at) VALUES (1, ?)`,
    [lastIdleAt],
  );
}

// ─── Characters ─────────────────────────────────────────────────────────────

export interface CharacterStateRow {
  id: string;
  level: number;
  exp: number;
  mood: CharacterMood;
  isUnlocked: boolean;
  totalFocusSeconds: number;
  currentBuildingId: string | null;
}

export async function loadCharacterStates(): Promise<CharacterStateRow[]> {
  const d = db();
  if (!d) return [];
  const rows = await d.getAllAsync<{
    id: string;
    level: number;
    exp: number;
    mood: CharacterMood;
    is_unlocked: number;
    total_focus_seconds: number;
    current_building_id: string | null;
  }>(
    'SELECT id, level, exp, mood, is_unlocked, total_focus_seconds, current_building_id FROM characters',
  );
  return rows.map((r) => ({
    id: r.id,
    level: r.level,
    exp: r.exp,
    mood: r.mood,
    isUnlocked: r.is_unlocked === 1,
    totalFocusSeconds: r.total_focus_seconds,
    currentBuildingId: r.current_building_id,
  }));
}

export async function saveCharacterState(c: CharacterStateRow): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO characters
       (id, level, exp, mood, is_unlocked, total_focus_seconds, current_building_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [c.id, c.level, c.exp, c.mood, c.isUnlocked ? 1 : 0, c.totalFocusSeconds, c.currentBuildingId ?? null],
  );
}

export async function loadActiveCharacterId(): Promise<string | null> {
  const d = db();
  if (!d) return null;
  const row = await d.getFirstAsync<{ value: string }>(
    `SELECT value FROM app_state WHERE key = 'active_character_id'`,
  );
  return row?.value ?? null;
}

export async function saveActiveCharacterId(id: string): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO app_state (key, value) VALUES ('active_character_id', ?)`,
    [id],
  );
}

// ─── Settings ───────────────────────────────────────────────────────────────

export async function loadSettings(): Promise<Record<string, string>> {
  const d = db();
  if (!d) return {};
  const rows = await d.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM app_state WHERE key LIKE 'setting_%'`,
  );
  const result: Record<string, string> = {};
  for (const r of rows) {
    result[r.key.replace('setting_', '')] = r.value;
  }
  return result;
}

export async function saveSetting(key: string, value: string | number | boolean): Promise<void> {
  const d = db();
  if (!d) return;
  await d.runAsync(
    `INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)`,
    [`setting_${key}`, String(value)],
  );
}

// ─── Daily reset helper ──────────────────────────────────────────────────────

/** Returns today's YYYY-MM-DD string. */
export { todayStr };

// ─── Reset ──────────────────────────────────────────────────────────────────

/** Delete all persisted data from every table. */
export async function clearAllData(): Promise<void> {
  const d = db();
  if (!d) return;
  await d.execAsync(`
    DELETE FROM economy;
    DELETE FROM timer_sessions;
    DELETE FROM timer_stats;
    DELETE FROM buildings;
    DELETE FROM town_state;
    DELETE FROM characters;
    DELETE FROM app_state;
  `);
}
