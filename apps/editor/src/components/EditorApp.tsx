import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { getBlockDefinition, listBlockTypes } from "@newsite/blocks";
import {
  createBlockInstance,
  createDocumentFromTemplate,
  isTemplateId,
  mapArticleBlocks,
  mapPageBlocks,
  normalizeArticles,
  normalizeDocument,
  normalizePages,
  siteBrand,
  slugifyPageName,
  type BlockType,
  type BlockStyle,
  type DocumentTheme,
  type PageDocument,
  type PageLayout,
  type TemplateId,
} from "@newsite/document";
import { applyThemeTokens } from "@newsite/theme";
import { useEffect, useRef, useState } from "react";
import {
  ApiError,
  createSite,
  deleteSite,
  fetchMessages,
  publishSite,
  showSite,
  updateSite,
  type Account,
  type InboxMessage,
  type ShowDuration,
} from "../lib/api";
import { loadDraft, saveDraft, type EditorDraft } from "../lib/draft";
import { themeTokensFromDocument } from "../lib/theme";
import { BlockList } from "./BlockList";
import { BlockPalette } from "./BlockPalette";
import { EditorShell } from "./EditorShell";
import { PropertiesPanel } from "./PropertiesPanel";

const templateLabels: Record<TemplateId, string> = {
  portfolio: "Portfolio",
  presentation: "Présentation",
  blank: "Page vide",
};

const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  if (hits.length > 0) {
    const specific = hits.filter((hit) => hit.id !== "canvas");
    return specific.length > 0 ? specific : hits;
  }
  return closestCenter(args);
};

function isBlockType(value: unknown): value is BlockType {
  return typeof value === "string" && listBlockTypes().includes(value as BlockType);
}

type EditorAppProps = {
  account: Account;
  onPreview: (pageSlug: string) => void;
  onAccount: (account: Account) => void;
  onLeave: () => void;
};

export function EditorApp({ account, onPreview, onAccount, onLeave }: EditorAppProps) {
  const [draft, setDraft] = useState<EditorDraft>(() => draftFromAccount(account));
  const [published, setPublished] = useState(account.site?.published ?? false);
  const [expiresAt, setExpiresAt] = useState<string | null>(account.site?.expiresAt ?? null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [surface, setSurface] = useState<"page" | "article">("page");
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingTemplate, setPendingTemplate] = useState<TemplateId | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [confirmDeleteSite, setConfirmDeleteSite] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [messages, setMessages] = useState<InboxMessage[] | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const ignorePaletteClick = useRef(false);
  const page = draft.document;
  const sitePages = normalizePages(page);
  const articles = normalizeArticles(page.articles);
  const activePage = sitePages.find((item) => item.id === activePageId) ?? sitePages[0];
  const activeArticle = articles.find((item) => item.id === activeArticleId) ?? null;
  const editingArticle = surface === "article" && activeArticle ? activeArticle : null;
  const canvasBlocks = surface === "article" ? (activeArticle?.blocks ?? []) : activePage.blocks;

  function updateBlocks(recipe: (blocks: PageDocument["blocks"]) => PageDocument["blocks"]) {
    if (surface === "article") {
      if (!editingArticle) return;
      updateDocument((current) => mapArticleBlocks(current, editingArticle.id, recipe));
      return;
    }
    updateDocument((current) => mapPageBlocks(current, activePage.id, recipe));
  }

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (!draft.siteId) return;
    const siteId = draft.siteId;
    const document = draft.document;
    const handle = window.setTimeout(() => {
      void updateSite(siteId, document).catch((error) => {
        if (error instanceof ApiError && error.status !== 0) {
          setPublishError(error.message);
        }
      });
    }, 700);
    return () => window.clearTimeout(handle);
  }, [draft]);

  useEffect(() => {
    applyThemeTokens(themeTokensFromDocument(page.theme));
  }, [page.theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function updateDocument(recipe: (document: PageDocument) => PageDocument) {
    setDraft((current) => ({ ...current, document: recipe(current.document) }));
  }

  function insertBlock(type: BlockType, beforeId?: string) {
    const block = createBlockInstance(type);
    updateBlocks((blocks) => {
      const next = [...blocks];
      if (beforeId) {
        const index = next.findIndex((item) => item.id === beforeId);
        if (index === -1) next.push(block);
        else next.splice(index, 0, block);
        return next;
      }
      if (type === "nav") {
        next.unshift(block);
        return next;
      }
      if (selectedId) {
        const index = next.findIndex((item) => item.id === selectedId);
        if (index >= 0) {
          next.splice(index + 1, 0, block);
          return next;
        }
      }
      next.push(block);
      return next;
    });
    setSelectedId(block.id);
  }

  function addBlock(type: BlockType) {
    if (ignorePaletteClick.current) return;
    insertBlock(type);
  }

  function removeBlock(id: string) {
    setSelectedId((current) => (current === id ? null : current));
    updateBlocks((blocks) => blocks.filter((block) => block.id !== id));
  }

  function changeBlock(id: string, props: Record<string, unknown>) {
    updateBlocks((blocks) => blocks.map((block) => (block.id === id ? { ...block, props } : block)));
  }

  function moveBlock(id: string, direction: -1 | 1) {
    updateBlocks((blocks) => {
      const index = blocks.findIndex((block) => block.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= blocks.length) return blocks;
      const next = [...blocks];
      const [moved] = next.splice(index, 1);
      if (!moved) return blocks;
      next.splice(target, 0, moved);
      return next;
    });
  }

  function changeStyle(id: string, style: BlockStyle) {
    updateBlocks((blocks) => blocks.map((block) => (block.id === id ? { ...block, style } : block)));
  }

  function changeTheme(theme: DocumentTheme) {
    updateDocument((current) => ({ ...current, theme }));
  }

  function changeLayout(layout: PageLayout) {
    updateDocument((current) => ({ ...current, layout }));
  }

  function changeSiteName(siteName: string) {
    updateDocument((current) => ({ ...current, siteName }));
  }

  function applyTemplate() {
    if (!pendingTemplate) return;
    const template = pendingTemplate;
    setDraft((current) => ({
      ...current,
      document: createDocumentFromTemplate(template),
    }));
    setSelectedId(null);
    setActivePageId(null);
    setPendingTemplate(null);
  }

  function selectPage(id: string) {
    setSurface("page");
    setActivePageId(id);
    setSelectedId(null);
    setConfirmRemove(false);
  }

  function addPage() {
    const id = `page-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`;
    updateDocument((current) => {
      const existing = normalizePages(current);
      const pages = normalizePages({
        blocks: existing[0]?.blocks ?? [],
        pages: [...existing, { id, name: "Nouvelle page", slug: "", blocks: [] }],
      });
      return { ...current, pages, blocks: pages[0]?.blocks ?? [] };
    });
    setActivePageId(id);
    setSelectedId(null);
  }

  function renamePage(id: string, name: string) {
    updateDocument((current) => {
      const renamed = normalizePages(current).map((item) => (item.id === id ? { ...item, name } : item));
      const pages = normalizePages({ blocks: renamed[0]?.blocks ?? [], pages: renamed });
      return { ...current, pages, blocks: pages[0]?.blocks ?? [] };
    });
  }

  function removePage(id: string) {
    updateDocument((current) => {
      const existing = normalizePages(current);
      if (existing.length < 2 || existing[0]?.id === id) return current;
      const remaining = existing.filter((item) => item.id !== id);
      const pages = normalizePages({ blocks: remaining[0]?.blocks ?? [], pages: remaining });
      return { ...current, pages, blocks: pages[0]?.blocks ?? [] };
    });
    setActivePageId((current) => (current === id ? null : current));
    setSelectedId(null);
    setConfirmRemove(false);
  }

  function movePage(index: number, direction: -1 | 1) {
    updateDocument((current) => {
      const existing = normalizePages(current);
      const target = index + direction;
      if (index <= 0 || target <= 0 || target >= existing.length) return current;
      const pages = [...existing];
      const [moved] = pages.splice(index, 1);
      if (!moved) return current;
      pages.splice(target, 0, moved);
      const normalized = normalizePages({ blocks: pages[0]?.blocks ?? [], pages });
      return { ...current, pages: normalized, blocks: normalized[0]?.blocks ?? [] };
    });
  }

  function refreshSlug(id: string) {
    updateDocument((current) => {
      const existing = normalizePages(current);
      const index = existing.findIndex((item) => item.id === id);
      if (index <= 0) return current;
      const page = existing[index];
      if (!page) return current;
      const nextSlug = slugifyPageName(page.name.trim() || "sans-nom");
      if (nextSlug === page.slug) return current;
      const pages = existing.map((item) =>
        item.id === id ? { ...item, slug: nextSlug, aliases: [...(item.aliases ?? []), item.slug] } : item,
      );
      const normalized = normalizePages({ blocks: pages[0]?.blocks ?? [], pages });
      return { ...current, pages: normalized, blocks: normalized[0]?.blocks ?? [] };
    });
  }

  function handleDragStart(event: DragStartEvent) {
    ignorePaletteClick.current = true;
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    window.setTimeout(() => {
      ignorePaletteClick.current = false;
    }, 0);

    if (!over) return;

    const origin = active.data.current?.origin;
    if (origin === "palette") {
      const type = active.data.current?.type;
      if (!isBlockType(type)) return;
      const beforeId = over.id === "canvas" ? undefined : String(over.id);
      insertBlock(type, beforeId);
      return;
    }

    if (active.id === over.id || over.id === "canvas") return;

    const targetId = editingArticle ? editingArticle.id : activePage.id;
    updateDocument((current) => {
      const map = editingArticle ? mapArticleBlocks : mapPageBlocks;
      return map(current, targetId, (blocks) => {
      const oldIndex = blocks.findIndex((block) => block.id === active.id);
      const newIndex = blocks.findIndex((block) => block.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return blocks;
      const next = [...blocks];
      const [moved] = next.splice(oldIndex, 1);
      if (!moved) return blocks;
      next.splice(newIndex, 0, moved);
      return next;
    });
    });
  }

  function handleDragCancel() {
    setActiveId(null);
    window.setTimeout(() => {
      ignorePaletteClick.current = false;
    }, 0);
  }

  async function ensureSite() {
    if (draft.siteId) return draft.siteId;
    const created = await createSite(page);
    setDraft((current) => ({ ...current, siteId: created.id, slug: created.slug }));
    onAccount({
      ...account,
      freeSiteUsed: true,
      site: { ...created, document: page, expiresAt: created.expiresAt ?? null },
    });
    return created.id;
  }

  async function saveOnAccount() {
    setPublishing(true);
    setPublishError(null);
    try {
      const siteId = await ensureSite();
      await updateSite(siteId, page);
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "L’enregistrement a échoué.");
    } finally {
      setPublishing(false);
    }
  }

  async function release(kind: "publish" | ShowDuration) {
    setPublishing(true);
    setPublishError(null);
    try {
      const siteId = await ensureSite();
      await updateSite(siteId, page);
      const released = kind === "publish" ? await publishSite(siteId) : await showSite(siteId, kind);
      setDraft((current) => ({ ...current, siteId: released.id, slug: released.slug }));
      setPublished(released.published);
      setExpiresAt(released.expiresAt);
      setShowChoices(false);
      onAccount({
        ...account,
        freeSiteUsed: true,
        site: {
          ...released,
          document: page,
          expiresAt: released.expiresAt ?? null,
        },
      });
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "La publication a échoué.");
    } finally {
      setPublishing(false);
    }
  }

  async function removeSite() {
    if (!draft.siteId) return;
    setPublishing(true);
    setPublishError(null);
    try {
      const next = await deleteSite(draft.siteId);
      onAccount(next);
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "Impossible de supprimer le site.");
      setPublishing(false);
    }
  }

  async function openInbox() {
    if (!draft.siteId) return;
    setInboxOpen(true);
    setMessages(null);
    try {
      setMessages(await fetchMessages(draft.siteId));
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "Impossible de lire les messages.");
      setInboxOpen(false);
    }
  }

  function addArticle() {
    const id = `article-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`;
    const date = new Date().toISOString().slice(0, 10);
    updateDocument((current) => ({
      ...current,
      articles: [
        ...normalizeArticles(current.articles),
        { id, title: "Nouvel article", slug: "", date, blocks: [] },
      ],
    }));
    setSurface("article");
    setActiveArticleId(id);
    setSelectedId(null);
  }

  function renameArticle(title: string) {
    if (!editingArticle) return;
    updateDocument((current) => ({
      ...current,
      articles: normalizeArticles(current.articles).map((item) =>
        item.id === editingArticle.id ? { ...item, title } : item,
      ),
    }));
  }

  function changeArticleDate(date: string) {
    if (!editingArticle || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    updateDocument((current) => ({
      ...current,
      articles: normalizeArticles(current.articles).map((item) =>
        item.id === editingArticle.id ? { ...item, date } : item,
      ),
    }));
  }

  function removeArticle() {
    if (!editingArticle) return;
    updateDocument((current) => ({
      ...current,
      articles: normalizeArticles(current.articles).filter((item) => item.id !== editingArticle.id),
    }));
    setActiveArticleId(null);
    setSurface("page");
    setSelectedId(null);
  }

  function openPreview() {
    saveDraft(draft);
    if (editingArticle) {
      onPreview(`blog/${editingArticle.slug || "article"}`);
      return;
    }
    onPreview(activePage.slug);
  }

  const activeLabel = labelForDrag(activeId, canvasBlocks);
  const publicPath = editingArticle ? `/blog/${editingArticle.slug}` : activePage.slug ? `/${activePage.slug}` : "";
  const publicUrl = draft.slug ? `${window.location.origin}/s/${draft.slug}${publicPath}` : null;
  const canCreate = !account.freeSiteUsed && !account.site && !draft.siteId;

  if (account.freeSiteUsed && !account.site && !draft.siteId) {
    return (
      <EditorShell>
        <header className="editor-header">
          <p className="editor-brand">NewSite</p>
          <p className="editor-tagline">
            Le site gratuit a déjà été utilisé. Le supprimer ne permet pas d’en créer un autre. Un abonnement
            sert, pour l’instant, à ouvrir un site de plus.
          </p>
          <div className="editor-actions">
            <button type="button" onClick={onLeave}>
              Me déconnecter
            </button>
          </div>
        </header>
      </EditorShell>
    );
  }

  return (
    <EditorShell>
      <header className="editor-header">
        <p className="editor-brand">NewSite</p>
        <p className="editor-tagline">
          {account.email}. Montrer donne un lien de quelques jours. Publier le laisse en ligne, à la même adresse.
        </p>
        <div className="editor-actions" aria-label="Actions principales">
          <label>
            <span className="visually-hidden">Modèle</span>
            <select
              aria-label="Modèle de départ"
              value=""
              onChange={(event) => {
                const value = event.target.value;
                if (isTemplateId(value)) setPendingTemplate(value);
              }}
            >
              <option value="">Choisir un modèle</option>
              {Object.entries(templateLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={openPreview}>
            Voir le site
          </button>
          {canCreate ? (
            <button type="button" onClick={() => void saveOnAccount()} disabled={publishing}>
              Garder sur mon compte
            </button>
          ) : null}
          <button type="button" onClick={() => setShowChoices(true)} disabled={publishing}>
            Montrer
          </button>
          <button type="button" className="is-primary" onClick={() => void release("publish")} disabled={publishing}>
            {publishing ? "En cours…" : "Publier"}
          </button>
          <button type="button" onClick={() => void openInbox()} disabled={!draft.siteId}>
            Messages
          </button>
          <button type="button" onClick={onLeave}>
            Me déconnecter
          </button>
        </div>
        {showChoices ? (
          <div className="template-confirm" role="group" aria-label="Durée du lien">
            <span>Combien de temps le lien reste en ligne ?</span>
            <button type="button" onClick={() => void release("24h")} disabled={publishing}>
              24 heures
            </button>
            <button type="button" onClick={() => void release("3d")} disabled={publishing}>
              3 jours
            </button>
            <button type="button" onClick={() => void release("7d")} disabled={publishing}>
              7 jours
            </button>
            <button type="button" onClick={() => setShowChoices(false)}>
              Annuler
            </button>
          </div>
        ) : null}
        {pendingTemplate ? (
          <div className="template-confirm" role="group" aria-label="Confirmer le modèle">
            <span>
              Remplacer le site par le modèle « {templateLabels[pendingTemplate]} » ? Le contenu actuel sera perdu.
            </span>
            <button type="button" className="is-primary" onClick={applyTemplate}>
              Remplacer
            </button>
            <button type="button" onClick={() => setPendingTemplate(null)}>
              Annuler
            </button>
          </div>
        ) : null}
        {confirmDeleteSite ? (
          <div className="template-confirm" role="group" aria-label="Supprimer le site">
            <span>Supprimer ce site ? Le compte reste, et le site gratuit ne pourra pas être recréé.</span>
            <button type="button" className="is-primary" onClick={() => void removeSite()}>
              Supprimer
            </button>
            <button type="button" onClick={() => setConfirmDeleteSite(false)}>
              Annuler
            </button>
          </div>
        ) : draft.siteId ? (
          <p className="editor-status">
            <button type="button" className="page-remove" onClick={() => setConfirmDeleteSite(true)}>
              Supprimer ce site
            </button>
          </p>
        ) : null}
        {publishError ? (
          <p className="editor-status editor-status--error" role="alert">
            {publishError}
          </p>
        ) : null}
        <p className="editor-status">{presenceLabel(published, expiresAt, Boolean(draft.slug))}</p>
        {publicUrl && published ? (
          <p className="editor-status">
            Adresse publique : <a href={publicUrl}>{publicUrl}</a>
          </p>
        ) : null}
        {inboxOpen ? (
          <section className="editor-inbox" aria-label="Messages reçus">
            <h2>Messages</h2>
            {messages === null ? <p>Chargement…</p> : null}
            {messages && messages.length === 0 ? <p>Aucun message pour le moment.</p> : null}
            {messages?.map((message) => (
              <article key={message.id}>
                <header>
                  <strong>{message.name}</strong>
                  <span>{message.email}</span>
                  <time dateTime={message.createdAt}>
                    {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(
                      new Date(message.createdAt),
                    )}
                  </time>
                </header>
                <p>{message.body}</p>
              </article>
            ))}
            <button type="button" onClick={() => setInboxOpen(false)}>
              Fermer
            </button>
          </section>
        ) : null}
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="editor-layout">
          <aside className="editor-panel editor-panel--left" aria-label="Bibliothèque de blocs">
            <h2>Blocs</h2>
            <p>Les blocs sont rangés par dossier. Glisse-en un sur la page, ou clique pour l’ajouter. Clique un texte pour l’écrire, puis règle l’apparence à droite.</p>
            <BlockPalette onAdd={addBlock} />
          </aside>

          <main className="editor-canvas" aria-label="Page en cours">
            <div className="page-tabs" role="tablist" aria-label="Pages du site">
              {sitePages.map((item, index) => (
                <div key={item.id} className="page-tab">
                  {index > 1 ? (
                    <button
                      type="button"
                      className="page-tab__move"
                      aria-label={`Monter ${item.name || "Sans nom"}`}
                      onClick={() => movePage(index, -1)}
                    >
                      ↑
                    </button>
                  ) : null}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={surface === "page" && item.id === activePage.id}
                    className={surface === "page" && item.id === activePage.id ? "is-selected" : undefined}
                    onClick={() => selectPage(item.id)}
                  >
                    {item.name || "Sans nom"}
                  </button>
                  {index > 0 && index < sitePages.length - 1 ? (
                    <button
                      type="button"
                      className="page-tab__move"
                      aria-label={`Descendre ${item.name || "Sans nom"}`}
                      onClick={() => movePage(index, 1)}
                    >
                      ↓
                    </button>
                  ) : null}
                </div>
              ))}
              <button type="button" onClick={addPage}>
                Ajouter une page
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={surface === "article"}
                className={surface === "article" ? "is-selected" : undefined}
                onClick={() => {
                  setSurface("article");
                  setActiveArticleId((current) => current ?? articles[0]?.id ?? null);
                  setSelectedId(null);
                }}
              >
                Blog
              </button>
            </div>
            {surface === "article" ? (
              <div className="page-tabs" role="tablist" aria-label="Articles du blog">
                {articles.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={item.id === activeArticle?.id}
                    className={item.id === activeArticle?.id ? "is-selected" : undefined}
                    onClick={() => {
                      setSurface("article");
                      setActiveArticleId(item.id);
                      setSelectedId(null);
                    }}
                  >
                    {item.title || "Sans titre"}
                  </button>
                ))}
                <button type="button" onClick={addArticle}>
                  Ajouter un article
                </button>
              </div>
            ) : null}
            <BlockList
              blocks={canvasBlocks}
              layout={page.layout}
              pages={sitePages}
              currentPageId={editingArticle ? "" : activePage.id}
              brand={siteBrand(page)}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onSelectPage={selectPage}
              onChangeBlock={changeBlock}
              onRemove={removeBlock}
              onMove={moveBlock}
            />
          </main>

          <PropertiesPanel
            page={{ ...page, blocks: canvasBlocks }}
            selectedId={selectedId}
            onChangeBlock={changeBlock}
            onChangeStyle={changeStyle}
            onChangeLayout={changeLayout}
            onChangeTheme={changeTheme}
            onRenamePage={(name) => renamePage(activePage.id, name)}
            onAskRemove={() => setConfirmRemove(true)}
            onConfirmRemove={() => removePage(activePage.id)}
            onCancelRemove={() => setConfirmRemove(false)}
            confirmRemove={confirmRemove}
            isHome={sitePages[0]?.id === activePage.id}
            pageSlug={activePage.slug}
            onRefreshSlug={() => refreshSlug(activePage.id)}
            pageName={activePage.name}
            onChangeSiteName={changeSiteName}
            article={editingArticle ? { title: editingArticle.title, date: editingArticle.date } : null}
            onRenameArticle={renameArticle}
            onChangeArticleDate={changeArticleDate}
            onRemoveArticle={removeArticle}
          />
        </div>
        <DragOverlay dropAnimation={null}>
          {activeLabel ? <div className="drag-overlay">{activeLabel}</div> : null}
        </DragOverlay>
      </DndContext>
    </EditorShell>
  );
}

function labelForDrag(activeId: string | null, blocks: { id: string; type: BlockType }[]): string | null {
  if (!activeId) return null;
  if (activeId.startsWith("palette:")) {
    const type = activeId.slice("palette:".length);
    if (!isBlockType(type)) return null;
    return getBlockDefinition(type)?.label ?? type;
  }
  const block = blocks.find((item) => item.id === activeId);
  if (!block) return null;
  return getBlockDefinition(block.type)?.label ?? block.type;
}

function draftFromAccount(account: Account): EditorDraft {
  if (!account.site) {
    const local = loadDraft();
    return { ...local, siteId: null, slug: null };
  }
  const document = normalizeDocument(account.site.document) ?? loadDraft().document;
  return {
    document,
    siteId: account.site.id,
    slug: account.site.slug,
  };
}

function presenceLabel(published: boolean, expiresAt: string | null, hasAddress: boolean): string {
  if (!hasAddress) return "Le brouillon reste sur cet appareil tant qu’il n’est pas gardé sur le compte.";
  if (!published) return "Brouillon enregistré. Montrer ou Publier le rend visible, à cette adresse.";
  if (!expiresAt) return "Publié, sans date de fin. Corriger le site ne change pas le lien.";
  const time = Date.parse(expiresAt);
  if (Number.isNaN(time) || time <= Date.now()) return "Le lien a expiré. Les visiteurs voient une page 404.";
  const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" }).format(new Date(time));
  return `Visible jusqu’au ${when}. Ensuite, les visiteurs voient une page 404.`;
}
