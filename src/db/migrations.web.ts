/** Web stub — no SQLite on web, so migrations are a no-op. */
export async function runMigrations(_db: unknown): Promise<void> {
  // no-op
}
