import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

const root = dirname(fileURLToPath(import.meta.url));
const dbPath = join(root, "..", "data", "newsite.db");

mkdirSync(dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS sites (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    document TEXT NOT NULL,
    published INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    free_site_used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    site_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    mailed INTEGER NOT NULL DEFAULT 0
  );
`);

ensureColumn("sites", "owner_id", "TEXT");
ensureColumn("sites", "expires_at", "TEXT");

const insertSite = db.prepare(`
  INSERT INTO sites (id, slug, document, published, created_at, updated_at, owner_id, expires_at)
  VALUES (?, ?, ?, 0, ?, ?, ?, NULL)
`);
const selectById = db.prepare(`SELECT * FROM sites WHERE id = ?`);
const selectByOwner = db.prepare(`SELECT * FROM sites WHERE owner_id = ? ORDER BY created_at ASC LIMIT 1`);
const selectPublishedBySlug = db.prepare(`SELECT * FROM sites WHERE slug = ? AND published = 1`);
const updateDocument = db.prepare(`UPDATE sites SET document = ?, updated_at = ? WHERE id = ?`);
const markRelease = db.prepare(`UPDATE sites SET published = 1, expires_at = ?, updated_at = ? WHERE id = ?`);
const deleteSiteById = db.prepare(`DELETE FROM sites WHERE id = ?`);
const deleteMessagesBySite = db.prepare(`DELETE FROM messages WHERE site_id = ?`);

const insertUser = db.prepare(`
  INSERT INTO users (id, email, password_hash, free_site_used, created_at)
  VALUES (?, ?, ?, 0, ?)
`);
const selectUserByEmail = db.prepare(`SELECT * FROM users WHERE email = ?`);
const selectUserById = db.prepare(`SELECT * FROM users WHERE id = ?`);
const markFreeUsed = db.prepare(`UPDATE users SET free_site_used = 1 WHERE id = ?`);
const insertSession = db.prepare(`INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)`);
const selectSession = db.prepare(`SELECT * FROM sessions WHERE token = ?`);
const deleteSession = db.prepare(`DELETE FROM sessions WHERE token = ?`);

const insertMessage = db.prepare(`
  INSERT INTO messages (id, site_id, author_name, author_email, body, created_at, mailed)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
const selectMessages = db.prepare(`SELECT * FROM messages WHERE site_id = ? ORDER BY created_at DESC`);

export function createUser(email, password) {
  const now = new Date().toISOString();
  const id = randomUUID();
  insertUser.run(id, email, hashPassword(password), now);
  return publicUser(selectUserById.get(id));
}

export function findUserByEmail(email) {
  return selectUserByEmail.get(email) ?? null;
}

export function verifyUser(email, password) {
  const row = findUserByEmail(email);
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  return publicUser(row);
}

export function getUser(id) {
  return publicUser(selectUserById.get(id));
}

export function openSession(userId) {
  const token = randomBytes(24).toString("hex");
  insertSession.run(token, userId, new Date().toISOString());
  return token;
}

export function userForToken(token) {
  if (!token) return null;
  const session = selectSession.get(token);
  if (!session) return null;
  return getUser(session.user_id);
}

export function closeSession(token) {
  if (token) deleteSession.run(token);
}

/**
 * Crée le site gratuit de l’auteur.
 * `free_site_used` reste à 1 même si le site est supprimé ensuite.
 */
export function createOwnedSite(userId, document) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const user = getUser(userId);
    if (!user) {
      db.exec("ROLLBACK");
      return { error: "Compte introuvable." };
    }
    if (getSiteByOwner(userId)) {
      db.exec("ROLLBACK");
      return { error: "Un abonnement est nécessaire pour créer un autre site." };
    }
    if (user.freeSiteUsed) {
      db.exec("ROLLBACK");
      return { error: "Le site gratuit a déjà été utilisé. Le supprimer ne permet pas d’en recréer un." };
    }

    const now = new Date().toISOString();
    const id = randomUUID();
    const payload = JSON.stringify(document);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const slug = randomBytes(4).toString("hex");
      try {
        insertSite.run(id, slug, payload, now, now, userId);
        markFreeUsed.run(userId);
        db.exec("COMMIT");
        return { site: getSite(id) };
      } catch (error) {
        if (!isUniqueSlugError(error) || attempt === 4) throw error;
      }
    }
    db.exec("ROLLBACK");
    return { error: "Impossible de créer le site." };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getSite(id) {
  return toSite(selectById.get(id));
}

export function getSiteByOwner(userId) {
  return toSite(selectByOwner.get(userId));
}

export function getPublishedBySlug(slug) {
  const site = toSite(selectPublishedBySlug.get(slug));
  if (!site) return null;
  if (site.expiresAt && Date.parse(site.expiresAt) <= Date.now()) return null;
  return site;
}

export function updateSite(id, document) {
  const existing = getSite(id);
  if (!existing) return null;
  updateDocument.run(JSON.stringify(document), new Date().toISOString(), id);
  return getSite(id);
}

/** `expiresAt` vide : le site reste en ligne. Une date : lien temporaire, même adresse. */
export function releaseSite(id, expiresAt) {
  const existing = getSite(id);
  if (!existing) return null;
  markRelease.run(expiresAt, new Date().toISOString(), id);
  return getSite(id);
}

export function deleteOwnedSite(id, userId) {
  const existing = getSite(id);
  if (!existing || existing.ownerId !== userId) return false;
  deleteMessagesBySite.run(id);
  deleteSiteById.run(id);
  return true;
}

export function addMessage(siteId, message, mailed) {
  const id = randomUUID();
  const now = new Date().toISOString();
  insertMessage.run(id, siteId, message.name, message.email, message.body, now, mailed ? 1 : 0);
  return {
    id,
    name: message.name,
    email: message.email,
    body: message.body,
    createdAt: now,
    mailed,
  };
}

export function listMessages(siteId) {
  return selectMessages.all(siteId).map((row) => ({
    id: row.id,
    name: row.author_name,
    email: row.author_email,
    body: row.body,
    createdAt: row.created_at,
    mailed: row.mailed === 1,
  }));
}

function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    freeSiteUsed: row.free_site_used === 1,
    createdAt: row.created_at,
  };
}

function toSite(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    ownerId: row.owner_id ?? null,
    published: row.published === 1,
    expiresAt: row.expires_at ?? null,
    document: JSON.parse(row.document),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 32);
  const previous = Buffer.from(hash, "hex");
  if (next.length !== previous.length) return false;
  return timingSafeEqual(next, previous);
}

function ensureColumn(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (columns.some((item) => item.name === column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

function isUniqueSlugError(error) {
  return error instanceof Error && /UNIQUE/i.test(error.message);
}
