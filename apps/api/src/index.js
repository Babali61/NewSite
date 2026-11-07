import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  addMessage,
  closeSession,
  createOwnedSite,
  createUser,
  deleteOwnedSite,
  findUserByEmail,
  getPublishedBySlug,
  getSite,
  getSiteByOwner,
  getUser,
  listMessages,
  openSession,
  releaseSite,
  updateSite,
  userForToken,
  verifyUser,
} from "./db.js";
import { deliverContactEmail } from "./mail.js";

const uploadsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "uploads");
mkdirSync(uploadsDir, { recursive: true });
const IMAGE_TYPES = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".gif", "image/gif"],
  [".webp", "image/webp"],
]);

const PORT = Number(process.env.PORT) || 3001;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/**
 * API NewSite. L’auteur s’inscrit, possède un site gratuit,
 * le montre pour une durée courte ou le publie sans date de fin.
 */
const server = createServer(async (req, res) => {
  const method = req.method ?? "GET";
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Authorization");

  if (method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    const file = serveUpload(method, url.pathname);
    if (file) {
      res.writeHead(file.status, { "Content-Type": file.type, "Cache-Control": "public, max-age=86400" });
      res.end(file.body);
      return;
    }
    const result = await route(method, url.pathname, req);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.writeHead(result.status);
    res.end(result.body === undefined ? "" : JSON.stringify(result.body, null, 2));
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    const message = error instanceof HttpError ? error.message : "Erreur interne";
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.writeHead(status);
    res.end(JSON.stringify({ error: message }));
  }
});

async function route(method, pathname, req) {
  if (method === "GET" && pathname === "/health") {
    return { status: 200, body: { ok: true, service: "@newsite/api", storage: "sqlite" } };
  }

  if (method === "GET" && pathname === "/") {
    return {
      status: 200,
      body: {
        name: "NewSite API",
        version: "0.0.0",
        storage: "sqlite",
        routes: [
          "POST /auth/signup",
          "POST /auth/login",
          "GET /auth/me",
          "POST /sites",
          "PUT /sites/:id",
          "POST /sites/:id/show",
          "POST /sites/:id/publish",
          "GET /sites/:id/messages",
          "POST /uploads",
          "GET /public/:slug",
          "POST /public/:slug/messages",
        ],
      },
    };
  }

  if (method === "POST" && pathname === "/auth/signup") {
    const body = await readJson(req);
    const email = cleanEmail(body?.email);
    const password = typeof body?.password === "string" ? body.password : "";
    if (!email) throw new HttpError(400, "Indique une adresse e-mail.");
    if (password.length < 8) throw new HttpError(400, "Le mot de passe doit contenir au moins 8 caractères.");
    if (findUserByEmail(email)) throw new HttpError(409, "Un compte existe déjà avec cette adresse.");
    const user = createUser(email, password);
    const token = openSession(user.id);
    return { status: 201, body: { token, user: await accountBody(user) } };
  }

  if (method === "POST" && pathname === "/auth/login") {
    const body = await readJson(req);
    const email = cleanEmail(body?.email);
    const password = typeof body?.password === "string" ? body.password : "";
    const user = email ? verifyUser(email, password) : null;
    if (!user) throw new HttpError(401, "Adresse ou mot de passe incorrect.");
    const token = openSession(user.id);
    return { status: 200, body: { token, user: await accountBody(user) } };
  }

  if (method === "POST" && pathname === "/auth/logout") {
    closeSession(bearerToken(req));
    return { status: 204 };
  }

  if (method === "GET" && pathname === "/auth/me") {
    const user = requireUser(req);
    return { status: 200, body: { user: await accountBody(user) } };
  }

  if (method === "POST" && pathname === "/sites") {
    const user = requireUser(req);
    const document = assertDocument(await readJson(req));
    const created = createOwnedSite(user.id, document);
    if (created.error) throw new HttpError(403, created.error);
    return { status: 201, body: publicSite(created.site) };
  }

  const siteMatch = pathname.match(/^\/sites\/([^/]+)$/);
  if (siteMatch && (method === "GET" || method === "PUT" || method === "DELETE")) {
    const user = requireUser(req);
    const id = decodeURIComponent(siteMatch[1]);
    const site = ownedSite(id, user.id);
    if (method === "GET") return { status: 200, body: publicSite(site) };
    if (method === "DELETE") {
      deleteOwnedSite(id, user.id);
      return { status: 200, body: { user: await accountBody(getUser(user.id)) } };
    }
    const document = assertDocument(await readJson(req));
    const updated = updateSite(id, document);
    return { status: 200, body: publicSite(updated) };
  }

  const showMatch = pathname.match(/^\/sites\/([^/]+)\/show$/);
  if (method === "POST" && showMatch) {
    const user = requireUser(req);
    const body = await readJson(req);
    const expiresAt = showExpiry(body?.duration);
    if (!expiresAt) throw new HttpError(400, "Choisis 24 heures, 3 jours ou 7 jours.");
    const site = ownedSite(decodeURIComponent(showMatch[1]), user.id);
    return { status: 200, body: publicSite(releaseSite(site.id, expiresAt)) };
  }

  const publishMatch = pathname.match(/^\/sites\/([^/]+)\/publish$/);
  if (method === "POST" && publishMatch) {
    const user = requireUser(req);
    const site = ownedSite(decodeURIComponent(publishMatch[1]), user.id);
    return { status: 200, body: publicSite(releaseSite(site.id, null)) };
  }

  const inboxMatch = pathname.match(/^\/sites\/([^/]+)\/messages$/);
  if (method === "GET" && inboxMatch) {
    const user = requireUser(req);
    const site = ownedSite(decodeURIComponent(inboxMatch[1]), user.id);
    return { status: 200, body: { messages: listMessages(site.id) } };
  }

  if (method === "POST" && pathname === "/uploads") {
    const user = requireUser(req);
    if (!getSiteByOwner(user.id)) throw new HttpError(403, "Crée d’abord ton site.");
    const saved = saveUpload(await readJson(req, 4_000_000), requestOrigin(req));
    return { status: 201, body: saved };
  }

  const messageMatch = pathname.match(/^\/public\/([^/]+)\/messages$/);
  if (method === "POST" && messageMatch) {
    const site = getPublishedBySlug(decodeURIComponent(messageMatch[1]));
    if (!site) throw new HttpError(404, "Page introuvable");
    const body = await readJson(req);
    const message = cleanMessage(body);
    if (!message) throw new HttpError(400, "Indique ton nom, ton e-mail et un message.");
    const owner = site.ownerId ? getUser(site.ownerId) : null;
    const siteName = typeof site.document.siteName === "string" ? site.document.siteName : "Site";
    let mailed = false;
    if (owner?.email) {
      mailed = await deliverContactEmail({
        to: owner.email,
        siteName,
        name: message.name,
        email: message.email,
        body: message.body,
      });
    }
    addMessage(site.id, message, mailed);
    return { status: 201, body: { ok: true, emailed: mailed } };
  }

  const publicMatch = pathname.match(/^\/public\/([^/]+)$/);
  if (method === "GET" && publicMatch) {
    const site = getPublishedBySlug(decodeURIComponent(publicMatch[1]));
    if (!site) throw new HttpError(404, "Page introuvable");
    return { status: 200, body: { slug: site.slug, document: site.document } };
  }

  throw new HttpError(404, "Not found");
}

function accountBody(user) {
  const site = getSiteByOwner(user.id);
  return {
    id: user.id,
    email: user.email,
    freeSiteUsed: user.freeSiteUsed || Boolean(site),
    site: site ? publicSite(site) : null,
  };
}

function requireUser(req) {
  const user = userForToken(bearerToken(req));
  if (!user) throw new HttpError(401, "Connecte-toi pour continuer.");
  return user;
}

function bearerToken(req) {
  const header = req.headers.authorization ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : "";
}

function ownedSite(id, userId) {
  const site = getSite(id);
  if (!site || site.ownerId !== userId) throw new HttpError(404, "Site introuvable");
  return site;
}

function cleanEmail(value) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

const SHOW_DURATIONS = {
  "24h": 24 * 60 * 60 * 1000,
  "3d": 3 * 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
};

function showExpiry(duration) {
  const span = SHOW_DURATIONS[duration];
  if (!span) return null;
  return new Date(Date.now() + span).toISOString();
}

function cleanMessage(value) {
  if (!value || typeof value !== "object") return null;
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const email = cleanEmail(value.email);
  const body = typeof value.body === "string" ? value.body.trim() : "";
  if (name.length < 1 || name.length > 80 || !email || body.length < 1 || body.length > 4000) return null;
  return { name, email, body };
}

function requestOrigin(req) {
  const host = req.headers.host ?? `localhost:${PORT}`;
  return `http://${host}`;
}

function saveUpload(value, origin) {
  const name = typeof value?.name === "string" ? value.name : "";
  const extension = extname(name).toLowerCase();
  const type = IMAGE_TYPES.get(extension);
  if (!type) throw new HttpError(400, "Choisis une image PNG, JPG, GIF ou WebP.");
  if (typeof value?.data !== "string" || value.data.length === 0) throw new HttpError(400, "Image manquante.");
  const bytes = Buffer.from(value.data, "base64");
  if (bytes.length < 16 || bytes.length > 2_500_000) throw new HttpError(413, "L’image doit faire moins de 2,5 Mo.");
  const fileName = `${randomUUID()}${extension}`;
  writeFileSync(join(uploadsDir, fileName), bytes);
  return { url: `${origin}/uploads/${fileName}` };
}

function serveUpload(method, pathname) {
  if (method !== "GET" || !pathname.startsWith("/uploads/")) return null;
  const fileName = pathname.slice("/uploads/".length);
  if (!/^[0-9a-f-]{36}\.(png|jpe?g|gif|webp)$/i.test(fileName)) return null;
  const type = IMAGE_TYPES.get(extname(fileName).toLowerCase());
  try {
    return { status: 200, type, body: readFileSync(join(uploadsDir, fileName)) };
  } catch {
    return null;
  }
}

function publicSite(site) {
  return {
    id: site.id,
    slug: site.slug,
    published: site.published,
    expiresAt: site.expiresAt,
    document: site.document,
    createdAt: site.createdAt,
    updatedAt: site.updatedAt,
  };
}

function assertDocument(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.blocks)) {
    throw new HttpError(400, "Document invalide");
  }
  const theme = value.theme;
  if (!theme || typeof theme !== "object") throw new HttpError(400, "Document invalide");
  if (![theme.colorPrimary, theme.colorText, theme.colorBg].every((color) => HEX_COLOR.test(String(color ?? "")))) {
    throw new HttpError(400, "Document invalide");
  }
  const blocksOk = value.blocks.every(
    (block) =>
      block &&
      typeof block.id === "string" &&
      block.id.length > 0 &&
      typeof block.type === "string" &&
      block.props &&
      typeof block.props === "object" &&
      !Array.isArray(block.props),
  );
  if (!blocksOk) throw new HttpError(400, "Document invalide");
  const stored = normalizePages(value);
  if (!stored) throw new HttpError(400, "Document invalide");
  return {
    version: 1,
    theme: {
      colorPrimary: theme.colorPrimary,
      colorText: theme.colorText,
      colorBg: theme.colorBg,
    },
    layout: normalizeLayout(value.layout),
    ...(typeof value.siteName === "string" && value.siteName.trim() ? { siteName: value.siteName.trim() } : {}),
    pages: stored.pages,
    blocks: stored.blocks,
    ...(storedArticles(value.articles).length > 0 ? { articles: storedArticles(value.articles) } : {}),
  };
}

function storedArticles(value) {
  if (!Array.isArray(value)) return [];
  const used = new Set(["blog"]);
  const articles = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || !Array.isArray(item.blocks) || !item.blocks.every(isBlock)) continue;
    const title = typeof item.title === "string" && item.title.trim() ? item.title.trim() : "Sans titre";
    let slug = cleanSlug(item.slug);
    if (!slug || slug === "blog" || used.has(slug)) slug = uniqueSlug(slugify(title), used);
    used.add(slug);
    const date = typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : new Date().toISOString().slice(0, 10);
    const id = typeof item.id === "string" && item.id.trim() ? item.id : `article-${articles.length + 1}`;
    articles.push({ id, title, slug, date, blocks: item.blocks });
  }
  return articles;
}

function normalizePages(value) {
  const rawPages = Array.isArray(value.pages) ? value.pages : [];
  const source = rawPages.length > 0 ? rawPages : [{ id: "accueil", name: "Accueil", blocks: value.blocks }];
  const pages = source
    .map((page, index) => {
      if (!page || typeof page !== "object" || !Array.isArray(page.blocks)) return null;
      if (!page.blocks.every(isBlock)) return null;
      const name = typeof page.name === "string" ? page.name : index === 0 ? "Accueil" : "Page";
      const id = typeof page.id === "string" && page.id.trim() ? page.id : `page-${index + 1}`;
      const slug = index === 0 ? "" : cleanSlug(page.slug);
      const aliases = index === 0 ? [] : cleanAliases(page.aliases);
      return { id, name, slug, aliases, blocks: page.blocks };
    })
    .filter(Boolean);
  if (pages.length !== source.length) return null;
  const ready = pages.length > 0 ? pages : [{ id: "accueil", name: "Accueil", slug: "", aliases: [], blocks: value.blocks }];
  const used = new Set(["", "blog"]);
  const assigned = ready.map((page, index) => {
    if (index === 0) return { ...page, slug: "", aliases: [] };
    let slug = page.slug === "blog" ? "" : page.slug;
    if (!slug || used.has(slug)) slug = uniqueSlug(page.name.trim() ? slugify(page.name) : "sans-nom", used);
    used.add(slug);
    return { ...page, slug };
  });
  const withSlugs = assigned.map((page, index) => {
    if (index === 0) return page;
    const aliases = [];
    for (const alias of page.aliases ?? []) {
      if (!alias || alias === page.slug || used.has(alias)) continue;
      used.add(alias);
      aliases.push(alias);
    }
    return { ...page, aliases };
  });
  return { pages: withSlugs, blocks: withSlugs[0].blocks };
}

function cleanSlug(value) {
  if (typeof value !== "string") return "";
  const slug = value.trim().toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : "";
}

function cleanAliases(value) {
  if (!Array.isArray(value)) return [];
  const aliases = [];
  for (const item of value) {
    const slug = cleanSlug(item);
    if (slug && !aliases.includes(slug)) aliases.push(slug);
  }
  return aliases;
}

function uniqueSlug(base, used) {
  let slug = base || "sans-nom";
  let count = 2;
  while (used.has(slug)) slug = `${base || "sans-nom"}-${count++}`;
  return slug;
}

function isBlock(block) {
  return (
    block &&
    typeof block.id === "string" &&
    block.id.length > 0 &&
    typeof block.type === "string" &&
    block.props &&
    typeof block.props === "object" &&
    !Array.isArray(block.props)
  );
}

function slugify(name) {
  const slug = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "sans-nom";
}

const PAGE_WIDTHS = new Set(["sm", "md", "lg", "full"]);
const PAGE_GAPS = new Set(["sm", "md", "lg"]);
const PAGE_LIGHTS = new Set(["none", "soft", "strong"]);

function normalizeLayout(value) {
  const layout = value && typeof value === "object" ? value : {};
  return {
    width: PAGE_WIDTHS.has(layout.width) ? layout.width : "md",
    gap: PAGE_GAPS.has(layout.gap) ? layout.gap : "md",
    light: PAGE_LIGHTS.has(layout.light) ? layout.light : "none",
  };
}

function readJson(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new HttpError(413, "Document trop volumineux"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new HttpError(400, "JSON invalide"));
      }
    });
    req.on("error", () => reject(new HttpError(400, "Requête interrompue")));
  });
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

server.listen(PORT, () => {
  console.log(`@newsite/api écoute sur http://localhost:${PORT}`);
});
