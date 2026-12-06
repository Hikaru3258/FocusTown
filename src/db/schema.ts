import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

/** Open (or create) the SQLite database. Must be called before getDb(). */
export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  _db = await SQLite.openDatabaseAsync('focustown.db');
  return _db;
}

/** Return the open database instance. Throws if not yet initialized. */
export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) throw new Error('Database not initialized. Call openDatabase() first.');
  return _db;
}

/** All CREATE TABLE statements — idempotent (IF NOT EXISTS). */
export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS economy (
  id              INTEGER PRIMARY KEY CHECK (id = 1),
  coins           INTEGER NOT NULL DEFAULT 0,
  total_earned    INTEGER NOT NULL DEFAULT 0,
  today_earned    INTEGER NOT NULL DEFAULT 0,
  daily_reset_date TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS timer_sessions (
  id               TEXT PRIMARY KEY,
  mode             TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL,
  completed_at     INTEGER NOT NULL,
  coins_earned     INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS timer_stats (
  id                  INTEGER PRIMARY KEY CHECK (id = 1),
  completed_sessions  INTEGER NOT NULL DEFAULT 0,
  sessions_in_cycle   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS buildings (
  id          TEXT PRIMARY KEY,
  is_unlocked INTEGER NOT NULL DEFAULT 0,
  level       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS town_state (
  id           INTEGER PRIMARY KEY CHECK (id = 1),
  last_idle_at INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS characters (
  id                   TEXT PRIMARY KEY,
  level                INTEGER NOT NULL DEFAULT 1,
  exp                  INTEGER NOT NULL DEFAULT 0,
  mood                 TEXT NOT NULL DEFAULT 'neutral',
  is_unlocked          INTEGER NOT NULL DEFAULT 0,
  total_focus_seconds  INTEGER NOT NULL DEFAULT 0,
  current_building_id  TEXT
);

CREATE TABLE IF NOT EXISTS app_state (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;
