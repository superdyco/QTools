import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { LINKS_DB_PATH } from "@/server/config";
import type { LinkRecord, LinkStore } from "./store";

/**
 * Local LinkStore backed by Node's built-in SQLite — no dependency, no
 * service to run. Good for development and single-node self-hosting; a
 * serverless deployment needs a networked store instead.
 */

let db: DatabaseSync | null = null;

function connect(): DatabaseSync {
  if (db) return db;
  fs.mkdirSync(path.dirname(LINKS_DB_PATH), { recursive: true });
  db = new DatabaseSync(LINKS_DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS links (
      slug        TEXT PRIMARY KEY,
      target_url  TEXT NOT NULL,
      expires_at  TEXT,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS links_expires_at ON links (expires_at);
  `);
  return db;
}

interface Row {
  slug: string;
  target_url: string;
  expires_at: string | null;
  created_at: string;
}

function toRecord(row: Row): LinkRecord {
  return {
    slug: row.slug,
    targetUrl: row.target_url,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

export const sqliteLinkStore: LinkStore = {
  async insert(record) {
    connect()
      .prepare(
        "INSERT INTO links (slug, target_url, expires_at, created_at) VALUES (?, ?, ?, ?)",
      )
      .run(
        record.slug,
        record.targetUrl,
        record.expiresAt,
        record.createdAt,
      );
  },

  async findBySlug(slug) {
    const row = connect()
      .prepare("SELECT * FROM links WHERE slug = ?")
      .get(slug) as Row | undefined;
    return row ? toRecord(row) : null;
  },

  async exists(slug) {
    const row = connect()
      .prepare("SELECT 1 AS hit FROM links WHERE slug = ?")
      .get(slug);
    return row !== undefined;
  },

  async deleteExpired(now) {
    const result = connect()
      .prepare("DELETE FROM links WHERE expires_at IS NOT NULL AND expires_at < ?")
      .run(now.toISOString());
    return Number(result.changes);
  },
};
