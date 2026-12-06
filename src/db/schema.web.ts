/**
 * Web stub — expo-sqlite v16's web build imports a .wasm asset that Metro
 * cannot resolve, so on web we skip persistence entirely. Stores fall back to
 * in-memory defaults (repository.ts already no-ops when getDb() returns null).
 */

export type SQLiteDatabase = unknown;

export async function openDatabase(): Promise<SQLiteDatabase> {
  return null;
}

export function getDb(): SQLiteDatabase {
  throw new Error('SQLite is not available on web.');
}

export const SCHEMA_SQL = '';
