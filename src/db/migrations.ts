import type { SQLiteDatabase } from 'expo-sqlite';
import { SCHEMA_SQL } from './schema';

/**
 * Run all DDL migrations.
 * Every statement is CREATE TABLE IF NOT EXISTS, so this is safe to re-run
 * on every app launch. Add future ALTER TABLE statements here with a
 * user_version guard when schema changes are needed.
 */
export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(SCHEMA_SQL);
}
