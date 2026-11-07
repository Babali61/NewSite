import { normalizeArticles, normalizeDocument, normalizePageLayout, normalizePages, siteBrand, type PageDocument } from "@newsite/document";
import { PageRenderer } from "@newsite/render";
import { applyThemeTokens } from "@newsite/theme";
import { useEffect, useMemo, useState } from "react";
import { ApiError, fetchPublicSite, sendPublicMessage } from "../lib/api";
import { loadDraft } from "../lib/draft";
import { themeTokensFromDocument } from "../lib/theme";

type SiteFrameProps = {
  document: PageDocument;
  pageSlug?: string;
  linkBase: string;
  onBack?: () => void;
  onSubmitContact?: (message: { name: string; email: string; body: string }) => Promise<{ emailed: boolean }>;
};

export function SiteFrame({ document, pageSlug = "", linkBase, onBack, onSubmitContact }: SiteFrameProps) {
  useEffect(() => {
    applyThemeTokens(themeTokensFromDocument(document.theme));
  }, [document.theme]);

  useEffect(() => {
    const previous = globalThis.document.title;
    const brand = siteBrand(document);
    const articleSlug = pageSlug.startsWith("blog/") ? pageSlug.slice("blog/".length) : "";
    const article = articleSlug
      ? normalizeArticles(document.articles).find((item) => item.slug === articleSlug)
      : undefined;
    const page = normalizePages(document).find(
      (item) => item.slug === pageSlug || (item.aliases ?? []).includes(pageSlug),
    );
    const pageLabel = page?.name.trim() || "Sans nom";
    const title = article
      ? `${article.title} — ${brand}`
      : pageSlug === "blog"
        ? `Blog — ${brand}`
        : page
          ? page.slug
            ? `${pageLabel} — ${brand}`
            : brand
          : `Page introuvable — ${brand}`;
    globalThis.document.title = title;
    return () => {
      globalThis.document.title = previous;
    };
  }, [document, pageSlug]);

  return (
    <div className="site-view" data-light={normalizePageLayout(document.layout).light}>
      {onBack ? (
        <div className="site-view__bar">
          <button type="button" onClick={onBack}>
            Retour à l’éditeur
          </button>
        </div>
      ) : null}
      <main className="site-view__page">
        <PageRenderer
          document={document}
          pageSlug={pageSlug}
          linkBase={linkBase}
          onSubmitContact={onSubmitContact}
        />
      </main>
    </div>
  );
}

export function PreviewScreen({ pageSlug = "", onBack }: { pageSlug?: string; onBack: () => void }) {
  const draft = useMemo(() => loadDraft(), []);
  return <SiteFrame document={draft.document} pageSlug={pageSlug} linkBase="/preview" onBack={onBack} />;
}

export function PublicSite({ slug, pageSlug = "" }: { slug: string; pageSlug?: string }) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "missing" }
    | { status: "error" }
    | { status: "ready"; document: PageDocument }
  >({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    fetchPublicSite(slug)
      .then((payload) => {
        const document = normalizeDocument(payload);
        if (!document) throw new Error("Document invalide");
        if (!cancelled) setState({ status: "ready", document });
      })
      .catch((error) => {
        if (cancelled) return;
        setState(error instanceof ApiError && error.status === 404 ? { status: "missing" } : { status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.status === "loading") {
    return (
      <div className="site-view">
        <p className="site-view__status">Chargement de la page…</p>
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <div className="site-view">
        <div className="site-view__status">
          <p>Cette page n’existe pas.</p>
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="site-view">
        <div className="site-view__status">
          <p>Impossible d’afficher cette page. Vérifie l’adresse, ou que l’API tourne.</p>
          <p>
            <a href="/">Retour à l’éditeur</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <SiteFrame
      document={state.document}
      pageSlug={pageSlug}
      linkBase={`/s/${slug}`}
      onSubmitContact={(message) => sendPublicMessage(slug, message)}
    />
  );
}
