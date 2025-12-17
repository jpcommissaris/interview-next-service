// DB file. Inits sqlite and creates tables & admin user.

import "server-only";

import { mkdirSync } from "fs";
import path from "path";

import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import {
  drizzle,
  type BetterSQLite3Database,
} from "drizzle-orm/better-sqlite3";

import * as schema from "./schema";

const databasePath = path.join(process.cwd(), "data", "app.db");

const globalForDb = globalThis as unknown as {
  sqliteDb?: BetterSQLite3Database<typeof schema>;
};

const initSql = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prompts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
  jwtlink TEXT,
  response TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
`;

function ensureAdminUser(sqlite: Database.Database) {
  const existingAdmin = sqlite
    .prepare("SELECT id FROM users WHERE username = ? LIMIT 1;")
    .get("admin") as { id: string } | undefined;

  if (!existingAdmin) {
    const passwordHash = bcrypt.hashSync("admin", 12);
    const id = crypto.randomUUID();

    sqlite
      .prepare(
        "INSERT OR IGNORE INTO users (id, username, password) VALUES (@id, @username, @password);"
      )
      .run({ id, username: "admin", password: passwordHash });
  }
}

function createConnection() {
  mkdirSync(path.dirname(databasePath), { recursive: true });

  const sqlite = new Database(databasePath);
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(initSql);

  ensureAdminUser(sqlite);

  return drizzle(sqlite, { schema });
}

export const db = globalForDb.sqliteDb ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.sqliteDb = db;
}

export { schema };
