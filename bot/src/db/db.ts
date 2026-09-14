import createDatabase, { type Database } from 'better-sqlite3';

export const db: Database = createDatabase('../data/data.db');
