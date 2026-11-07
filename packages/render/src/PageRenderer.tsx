import { getBlockDefinition } from "@newsite/blocks";
import {
  normalizeArticles,
  normalizeBlockStyle,
  normalizePageLayout,
  normalizePages,
  siteBrand,
  type BlockInstance,
  type PageDocument,
  type SiteArticle,
  type SitePage,
} from "@newsite/document";
import { SiteMenu } from "./SiteMenu";

type BlockViewProps = {
  block: BlockInstance;
  editing?: boolean;
  active?: boolean;
  onChangeProp?: (key: string, value: unknown) => void;
  onEditStart?: () => void;
  pages?: { name: string; slug: string }[];
  hrefFor?: (slug: string) => string;
  onSubmitContact?: (message: { name: string; email: string; body: string }) => Promise<{ emailed: boolean }>;
};

/** Rendu d’un bloc — partagé par l’éditeur et la page publique. */
export function BlockView({
  block,
  editing = false,
  active = false,
  onChangeProp,
  onEditStart,
  pages,
  hrefFor,
  onSubmitContact,
}: BlockViewProps) {
  const style = normalizeBlockStyle(block.style);
  const frameStyle = style.background === "custom" ? { backgroundColor: style.backgroundColor } : undefined;
  const definition = getBlockDefinition(block.type);
  const Component = definition?.component;

  return (
    <div
      className="ns-block-frame"
      data-block-id={block.id}
      data-block-type={block.type}
      data-align={style.align}
      data-bg={style.background}
      data-pad={style.padding}
      data-radius={style.radius}
      data-width={style.width}
      data-media={style.media}
      data-ratio={style.ratio}
      data-layout={style.layout}
      data-shadow={style.shadow}
      data-glow={style.glow}
      style={frameStyle}
    >
      {Component ? (
        <Component
          props={block.props}
          editing={editing}
          active={active}
          onChangeProp={onChangeProp}
          onEditStart={onEditStart}
          pages={pages}
          hrefFor={hrefFor}
          onSubmitContact={block.type === "contact" ? onSubmitContact : undefined}
        />
      ) : (
        <div className="ns-block ns-block--unknown">Bloc inconnu : {block.type}</div>
      )}
    </div>
  );
}

type ContactSubmit = (message: { name: string; email: string; body: string }) => Promise<{ emailed: boolean }>;

type PageRendererProps = {
  document: PageDocument;
  pageSlug?: string;
  linkBase?: string;
  onSubmitContact?: ContactSubmit;
};

/**
 * Même renderer pour l’éditeur et le site public (preview ≈ live).
 * `pageSlug` vide affiche l’accueil.
 */
export function PageRenderer({ document, pageSlug = "", linkBase = "", onSubmitContact }: PageRendererProps) {
  const pages = normalizePages(document);
  const articles = normalizeArticles(document.articles);
  const layout = normalizePageLayout(document.layout);
  const menuPages = articles.length > 0 ? [...pages, { id: "blog", name: "Blog", slug: "blog", blocks: [] }] : pages;
  if (pageSlug === "blog" || pageSlug.startsWith("blog/")) {
    return (
      <BlogView
        document={document}
        articles={articles}
        pageSlug={pageSlug}
        linkBase={linkBase}
        menuPages={menuPages}
        layout={layout}
        onSubmitContact={onSubmitContact}
      />
    );
  }
  const current = findPage(pages, pageSlug);
  if (!current) {
    return (
      <div className="ns-page ns-page--missing" data-width={layout.width} data-gap={layout.gap}>
        <p>Cette page n’existe pas.</p>
        <p>
          <a href={linkBase}>Retour à l’accueil</a>
        </p>
      </div>
    );
  }
  const navPages = pages.map((page) => ({ name: page.name, slug: page.slug }));
  const hrefFor = (slug: string) => (slug ? `${linkBase}/${slug}` : linkBase);
  return (
    <div className="ns-page" data-width={layout.width} data-gap={layout.gap}>
      <SiteMenu brand={siteBrand(document)} pages={menuPages} currentSlug={current.slug} linkBase={linkBase} />
      {current.blocks.map((block) => (
        <BlockView
          key={block.id}
          block={block}
          pages={navPages}
          hrefFor={hrefFor}
          onSubmitContact={onSubmitContact}
        />
      ))}
    </div>
  );
}

function BlogView({
  document,
  articles,
  pageSlug,
  linkBase,
  menuPages,
  layout,
  onSubmitContact,
}: {
  document: PageDocument;
  articles: SiteArticle[];
  pageSlug: string;
  linkBase: string;
  menuPages: SitePage[];
  layout: { width: string; gap: string };
  onSubmitContact?: ContactSubmit;
}) {
  const articleSlug = pageSlug.startsWith("blog/") ? pageSlug.slice("blog/".length) : "";
  const article = articles.find((item) => item.slug === articleSlug);
  const hrefFor = (slug: string) => (slug ? `${linkBase}/${slug}` : linkBase);
  const dated = [...articles].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "fr"));

  return (
    <div className="ns-page" data-width={layout.width} data-gap={layout.gap}>
      <SiteMenu brand={siteBrand(document)} pages={menuPages} currentSlug="blog" linkBase={linkBase} />
      {articleSlug && !article ? (
        <div className="ns-page--missing">
          <p>Cette page n’existe pas.</p>
          <p>
            <a href={hrefFor("blog")}>Retour au blog</a>
          </p>
        </div>
      ) : null}
      {article ? (
        <article className="ns-blog-article">
          <p className="ns-blog-date">{formatArticleDate(article.date)}</p>
          <h1>{article.title}</h1>
          {article.blocks.map((block) => (
            <BlockView key={block.id} block={block} hrefFor={hrefFor} onSubmitContact={onSubmitContact} />
          ))}
        </article>
      ) : null}
      {!articleSlug ? (
        <section className="ns-blog">
          <h1>Blog</h1>
          {dated.length === 0 ? <p>Aucun article pour le moment.</p> : null}
          <ul>
            {dated.map((item) => (
              <li key={item.id}>
                <a href={hrefFor(`blog/${item.slug}`)}>{item.title}</a>
                <time dateTime={item.date}>{formatArticleDate(item.date)}</time>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function formatArticleDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(year, month - 1, day));
}

function findPage(pages: SitePage[], pageSlug: string): SitePage | undefined {
  return pages.find((page) => page.slug === pageSlug || (page.aliases ?? []).includes(pageSlug));
}
