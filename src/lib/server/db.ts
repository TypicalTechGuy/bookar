import { DATABASE_FILE } from '$app/env/private';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

let db: BetterSQLite3Database<typeof schema> | null = null;

/** Lazily open the SQLite database so it is only touched when the DB is used. */
export function getDb(): BetterSQLite3Database<typeof schema> {
	if (db) return db;
	const sqlite = new Database(DATABASE_FILE);
	sqlite.pragma('journal_mode = WAL');
	sqlite.pragma('foreign_keys = ON');
	db = drizzle(sqlite, { schema });
	return db;
}
