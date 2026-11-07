/** Types du document page (JSON sérialisable). */

export type BlockType =
  | "nav"
  | "divider"
  | "spacer"
  | "footer"
  | "heading"
  | "hero"
  | "text"
  | "quote"
  | "faq"
  | "image"
  | "imageText"
  | "gallery"
  | "video"
  | "features"
  | "steps"
  | "stats"
  | "cta"
  | "contact"
  | "pricing"
  | "testimonials"
  | "logos";

export type BlockAlign = "left" | "center" | "right";
export type BlockBackground = "none" | "surface" | "primary" | "custom";
export type BlockPadding = "none" | "sm" | "md" | "lg";
export type BlockRadius = "none" | "sm" | "md" | "lg";
export type BlockWidth = "sm" | "md" | "lg" | "full";
export type BlockMediaSize = "sm" | "md" | "lg" | "full";
export type BlockMediaRatio = "landscape" | "square" | "portrait";
/** Place du bloc dans la grille de la page. */
export type BlockLayout = "stack" | "half" | "third" | "wide";
export type BlockShadow = "none" | "soft" | "lift";
export type BlockGlow = "none" | "soft" | "strong";

/** Apparence propre à un bloc, indépendante du thème de la page. */
export type BlockStyle = {
  align: BlockAlign;
  background: BlockBackground;
  backgroundColor: string;
  padding: BlockPadding;
  radius: BlockRadius;
  width: BlockWidth;
  media: BlockMediaSize;
  ratio: BlockMediaRatio;
  layout: BlockLayout;
  shadow: BlockShadow;
  glow: BlockGlow;
};

export const defaultBlockStyle: BlockStyle = {
  align: "left",
  background: "none",
  backgroundColor: "#f3f6f5",
  padding: "none",
  radius: "none",
  width: "full",
  media: "full",
  ratio: "landscape",
  layout: "stack",
  shadow: "none",
  glow: "none",
};

export type BlockInstance = {
  id: string;
  type: BlockType;
  props: Record<string, unknown>;
  style?: BlockStyle;
};

/** Couleurs éditées dans l’éditeur et enregistrées avec la page. */
export type DocumentTheme = {
  colorPrimary: string;
  colorText: string;
  colorBg: string;
};

export const defaultDocumentTheme: DocumentTheme = {
  colorPrimary: "#22746f",
  colorText: "#1a2a2a",
  colorBg: "#ffffff",
};

export type PageWidth = "sm" | "md" | "lg" | "full";
export type PageGap = "sm" | "md" | "lg";
/** Halo en haut de page, calé sur la couleur principale. */
export type PageLight = "none" | "soft" | "strong";

/** Largeur, espacement et lumière, partagés par tout le site. */
export type PageLayout = {
  width: PageWidth;
  gap: PageGap;
  light: PageLight;
};

export const defaultPageLayout: PageLayout = {
  width: "md",
  gap: "md",
  light: "none",
};

export type PageDocument = {
  version: 1;
  theme: DocumentTheme;
  layout?: PageLayout;
  /** Nom affiché dans le menu, commun à toutes les pages. */
  siteName?: string;
  /** Blocs de la page d’accueil. Recopiés depuis `pages[0]`. */
  blocks: BlockInstance[];
  pages?: SitePage[];
  /** Articles datés, distincts des pages. */
  articles?: SiteArticle[];
};

export type SitePage = {
  id: string;
  name: string;
  /** Vide pour l’accueil : l’adresse du site suffit. */
  slug: string;
  /** Anciennes adresses qui ouvrent encore cette page. */
  aliases?: string[];
  blocks: BlockInstance[];
};

/** Article de blog, composé avec les mêmes blocs qu’une page. */
export type SiteArticle = {
  id: string;
  title: string;
  slug: string;
  /** Jour de publication, au format AAAA-MM-JJ. */
  date: string;
  blocks: BlockInstance[];
};

export const templateIds = ["portfolio", "presentation", "blank"] as const;
export type TemplateId = (typeof templateIds)[number];

const blockDefaults: Record<BlockType, Record<string, unknown>> = {
  nav: { brand: "Mon site", links: ["Accueil", "À propos"] },
  divider: { label: "" },
  spacer: { size: "md" },
  footer: { text: "© Mon site" },
  heading: { eyebrow: "Bienvenue", title: "Un titre clair" },
  hero: { title: "Nouveau titre", subtitle: "Une phrase pour présenter la page." },
  text: { body: "Écris ici le texte de cette section." },
  quote: { text: "Une phrase qui donne le ton.", author: "Prénom Nom" },
  faq: {
    title: "Questions fréquentes",
    items: ["Comment publier ? :: Clique sur Publier, tu obtiens une adresse.", "Puis-je changer les couleurs ? :: Oui, pour la page et pour chaque bloc."],
  },
  image: { imageUrl: "", caption: "Légende de l’image" },
  imageText: {
    imageUrl: "",
    title: "Une image, un texte",
    body: "Décris ce que montre l’image.",
  },
  gallery: { title: "Galerie", images: [""] },
  video: { title: "Vidéo", url: "" },
  features: {
    title: "Ce que je propose",
    items: ["Clair", "Rapide", "Sans code"],
  },
  steps: {
    title: "Comment ça se passe",
    items: ["Choisir un modèle", "Écrire les textes", "Publier"],
  },
  stats: {
    title: "En chiffres",
    items: ["12 :: projets", "8 :: années", "100 % :: sur mesure"],
  },
  cta: {
    title: "Envie d’en parler ?",
    label: "Me contacter",
  },
  contact: {
    title: "Écrire",
    email: "bonjour@exemple.fr",
    phone: "06 00 00 00 00",
    address: "Lyon",
  },
  pricing: {
    title: "Tarifs",
    items: ["Découverte :: 0 €", "Site vitrine :: 490 €"],
    note: "Sans engagement.",
  },
  testimonials: {
    title: "Ils en parlent",
    items: ["Un site clair, enfin. :: Camille", "Publié dans l’après-midi. :: Marc"],
  },
  logos: {
    title: "Ils me font confiance",
    items: ["Atelier Nord", "Maison Luce", "Studio Brume"],
  },
};

const templates: Record<TemplateId, PageDocument> = {
  portfolio: {
    version: 1,
    theme: { ...defaultDocumentTheme },
    blocks: [
      block("portfolio-nav", "nav", { brand: "Camille Bernard", links: ["Accueil", "À propos"] }),
      block("portfolio-hero", "hero", {
        title: "Camille Bernard",
        subtitle: "Je conçois des sites clairs pour les indépendants.",
      }),
      block("portfolio-text", "text", {
        body: "Depuis dix ans, j’aide les petites structures à se présenter simplement, sans jargon.",
      }),
      block("portfolio-features", "features", {
        title: "Services",
        items: ["Site vitrine", "Identité visuelle", "Accompagnement"],
      }),
      block("portfolio-cta", "cta", { title: "Un projet en tête ?", label: "Écrire un message" }),
      block("portfolio-footer", "footer", { text: "© Camille Bernard" }),
    ],
    pages: [
      {
        id: "portfolio-home",
        name: "Accueil",
        slug: "",
        blocks: [
          block("portfolio-nav", "nav", { brand: "Camille Bernard", links: ["Accueil", "À propos"] }),
          block("portfolio-hero", "hero", {
            title: "Camille Bernard",
            subtitle: "Je conçois des sites clairs pour les indépendants.",
          }),
          block("portfolio-text", "text", {
            body: "Depuis dix ans, j’aide les petites structures à se présenter simplement, sans jargon.",
          }),
          block("portfolio-features", "features", {
            title: "Services",
            items: ["Site vitrine", "Identité visuelle", "Accompagnement"],
          }),
          block("portfolio-cta", "cta", { title: "Un projet en tête ?", label: "Écrire un message" }),
          block("portfolio-footer", "footer", { text: "© Camille Bernard" }),
        ],
      },
      {
        id: "portfolio-about",
        name: "À propos",
        slug: "a-propos",
        blocks: [
          block("portfolio-about-nav", "nav", { brand: "Camille Bernard", links: ["Accueil", "À propos"] }),
          block("portfolio-about-text", "text", {
            body: "J’accompagne les indépendants de la première phrase jusqu’à la mise en ligne.",
          }),
          block("portfolio-about-footer", "footer", { text: "© Camille Bernard" }),
        ],
      },
    ],
  },
  presentation: {
    version: 1,
    theme: { ...defaultDocumentTheme, colorPrimary: "#8a4b2f" },
    blocks: [
      block("presentation-nav", "nav", { brand: "Atelier Lume", links: ["La boutique", "L’atelier"] }),
      block("presentation-hero", "hero", {
        title: "Atelier Lume",
        subtitle: "Céramique tournée à la main, en petites séries.",
      }),
      block("presentation-image", "imageText", {
        imageUrl: "",
        title: "Le vase du mois",
        body: "Grès émaillé, pièce unique.",
      }),
      block("presentation-text", "text", {
        body: "Chaque pièce est tournée, séchée, puis cuite dans l’atelier.",
      }),
      block("presentation-footer", "footer", { text: "© Atelier Lume" }),
    ],
  },
  blank: {
    version: 1,
    theme: { ...defaultDocumentTheme },
    blocks: [],
  },
};

function block(id: string, type: BlockType, props: Record<string, unknown>): BlockInstance {
  return { id, type, props };
}

export function isTemplateId(value: string): value is TemplateId {
  return (templateIds as readonly string[]).includes(value);
}

export function createEmptyDocument(): PageDocument {
  return structuredClone(templates.blank);
}

/** Document de départ : le modèle portfolio. */
export function createDemoDocument(): PageDocument {
  return createDocumentFromTemplate("portfolio");
}

export function createDocumentFromTemplate(template: TemplateId): PageDocument {
  const document = normalizeDocument(structuredClone(templates[template]));
  if (!document) return structuredClone(templates.blank);
  return document;
}

/** Nouveau bloc avec un id stable, prêt à être inséré dans le document. */
export function createBlockInstance(type: BlockType): BlockInstance {
  const randomId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    id: `b-${type}-${randomId}`,
    type,
    props: structuredClone(blockDefaults[type]),
    style: structuredClone(defaultBlockStyle),
  };
}

const blockAligns = new Set<BlockAlign>(["left", "center", "right"]);
const blockBackgrounds = new Set<BlockBackground>(["none", "surface", "primary", "custom"]);
const blockPaddings = new Set<BlockPadding>(["none", "sm", "md", "lg"]);
const blockRadii = new Set<BlockRadius>(["none", "sm", "md", "lg"]);
const blockWidths = new Set<BlockWidth>(["sm", "md", "lg", "full"]);
const blockMediaSizes = new Set<BlockMediaSize>(["sm", "md", "lg", "full"]);
const blockMediaRatios = new Set<BlockMediaRatio>(["landscape", "square", "portrait"]);
const blockLayouts = new Set<BlockLayout>(["stack", "half", "third", "wide"]);
const blockShadows = new Set<BlockShadow>(["none", "soft", "lift"]);
const blockGlows = new Set<BlockGlow>(["none", "soft", "strong"]);

export function normalizeBlockStyle(value: unknown): BlockStyle {
  const style = value && typeof value === "object" ? (value as Partial<BlockStyle>) : {};
  const align = style.align;
  const background = style.background;
  const padding = style.padding;
  const radius = style.radius;
  const width = style.width;
  const media = style.media;
  const ratio = style.ratio;
  const layout = style.layout;
  const shadow = style.shadow;
  const glow = style.glow;
  return {
    align: align && blockAligns.has(align) ? align : defaultBlockStyle.align,
    background: background && blockBackgrounds.has(background) ? background : defaultBlockStyle.background,
    backgroundColor: hexColor.test(String(style.backgroundColor ?? ""))
      ? String(style.backgroundColor)
      : defaultBlockStyle.backgroundColor,
    padding: padding && blockPaddings.has(padding) ? padding : defaultBlockStyle.padding,
    radius: radius && blockRadii.has(radius) ? radius : defaultBlockStyle.radius,
    width: width && blockWidths.has(width) ? width : defaultBlockStyle.width,
    media: media && blockMediaSizes.has(media) ? media : defaultBlockStyle.media,
    ratio: ratio && blockMediaRatios.has(ratio) ? ratio : defaultBlockStyle.ratio,
    layout: layout && blockLayouts.has(layout) ? layout : defaultBlockStyle.layout,
    shadow: shadow && blockShadows.has(shadow) ? shadow : defaultBlockStyle.shadow,
    glow: glow && blockGlows.has(glow) ? glow : defaultBlockStyle.glow,
  };
}

const pageWidths = new Set<PageWidth>(["sm", "md", "lg", "full"]);
const pageGaps = new Set<PageGap>(["sm", "md", "lg"]);
const pageLights = new Set<PageLight>(["none", "soft", "strong"]);

export function normalizePageLayout(value: unknown): PageLayout {
  const layout = value && typeof value === "object" ? (value as Partial<PageLayout>) : {};
  const width = layout.width;
  const gap = layout.gap;
  const light = layout.light;
  return {
    width: width && pageWidths.has(width) ? width : defaultPageLayout.width,
    gap: gap && pageGaps.has(gap) ? gap : defaultPageLayout.gap,
    light: light && pageLights.has(light) ? light : defaultPageLayout.light,
  };
}

const hexColor = /^#[0-9a-fA-F]{6}$/;

export function normalizeTheme(value: unknown): DocumentTheme {
  const theme = value && typeof value === "object" ? (value as Partial<DocumentTheme>) : {};
  return {
    colorPrimary: hexColor.test(String(theme.colorPrimary ?? ""))
      ? String(theme.colorPrimary)
      : defaultDocumentTheme.colorPrimary,
    colorText: hexColor.test(String(theme.colorText ?? ""))
      ? String(theme.colorText)
      : defaultDocumentTheme.colorText,
    colorBg: hexColor.test(String(theme.colorBg ?? ""))
      ? String(theme.colorBg)
      : defaultDocumentTheme.colorBg,
  };
}

export function isPageDocument(value: unknown): value is PageDocument {
  if (!value || typeof value !== "object") return false;
  const doc = value as PageDocument;
  return doc.version === 1 && Array.isArray(doc.blocks);
}

export function normalizeDocument(value: unknown): PageDocument | null {
  if (!isPageDocument(value)) return null;
  const pages = normalizePages(value);
  const siteName = readSiteName(value, pages);
  const articles = normalizeArticles("articles" in value ? value.articles : undefined);
  return {
    version: 1,
    theme: normalizeTheme("theme" in value ? value.theme : undefined),
    layout: normalizePageLayout("layout" in value ? value.layout : undefined),
    ...(siteName ? { siteName } : {}),
    pages,
    blocks: pages[0]?.blocks ?? [],
    ...(articles.length > 0 ? { articles } : {}),
  };
}

/** Nom du menu : le nom du site, sinon la marque du premier bloc Navigation. */
export function siteBrand(document: PageDocument): string {
  const named = document.siteName?.trim();
  if (named) return named;
  return "Mon site";
}

export function slugifyPageName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "sans-nom";
}

export function normalizePages(value: { blocks?: unknown; pages?: unknown }): SitePage[] {
  const rawPages = Array.isArray(value.pages) ? value.pages : [];
  const source = rawPages.length > 0 ? rawPages : [{ id: "accueil", name: "Accueil", slug: "", blocks: value.blocks }];
  const pages = source.map((page, index) => normalizeSitePage(page, index)).filter((page) => page !== null);
  if (pages.length === 0) {
    return [{ id: "accueil", name: "Accueil", slug: "", blocks: [] }];
  }
  return assignPageSlugs(pages);
}

export function normalizeArticles(value: unknown): SiteArticle[] {
  if (!Array.isArray(value)) return [];
  const used = new Set<string>(["blog"]);
  const articles: SiteArticle[] = [];
  for (const item of value) {
    const article = normalizeArticle(item, articles.length, used);
    if (!article) continue;
    used.add(article.slug);
    articles.push(article);
  }
  return articles;
}

export function mapArticleBlocks(
  document: PageDocument,
  articleId: string,
  mapBlocks: (blocks: BlockInstance[]) => BlockInstance[],
): PageDocument {
  const articles = normalizeArticles(document.articles).map((article) =>
    article.id === articleId ? { ...article, blocks: mapBlocks(article.blocks) } : article,
  );
  return { ...document, articles };
}

export function mapPageBlocks(
  document: PageDocument,
  pageId: string,
  mapBlocks: (blocks: BlockInstance[]) => BlockInstance[],
): PageDocument {
  const pages = normalizePages(document);
  const target = pages.some((page) => page.id === pageId) ? pageId : pages[0].id;
  const next = pages.map((page) => (page.id === target ? { ...page, blocks: mapBlocks(page.blocks) } : page));
  return { ...document, pages: next, blocks: next[0]?.blocks ?? [] };
}

function normalizeArticle(value: unknown, index: number, used: Set<string>): SiteArticle | null {
  if (!value || typeof value !== "object") return null;
  const article = value as Partial<SiteArticle>;
  const blocks = Array.isArray(article.blocks) ? article.blocks.filter(isBlockInstance) : null;
  if (!blocks) return null;
  const title = typeof article.title === "string" && article.title.trim() ? article.title.trim() : "Sans titre";
  const id = typeof article.id === "string" && article.id.trim() ? article.id : `article-${index + 1}`;
  let slug = cleanSlug(article.slug);
  if (!slug || slug === "blog" || used.has(slug)) slug = uniqueSlug(slugifyPageName(title), used);
  const date = typeof article.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(article.date)
    ? article.date
    : new Date().toISOString().slice(0, 10);
  return {
    id,
    title,
    slug,
    date,
    blocks: blocks.map((block) => ({ ...block, style: normalizeBlockStyle(block.style) })),
  };
}

function normalizeSitePage(value: unknown, index: number): SitePage | null {
  if (!value || typeof value !== "object") return null;
  const page = value as Partial<SitePage>;
  const name = typeof page.name === "string" ? page.name : index === 0 ? "Accueil" : "Page";
  const id = typeof page.id === "string" && page.id.trim() ? page.id : `page-${index + 1}`;
  const blocks = Array.isArray(page.blocks) ? page.blocks : [];
  const slug = index === 0 ? "" : cleanSlug(page.slug);
  const aliases = index === 0 ? [] : cleanAliases(page.aliases);
  return {
    id,
    name,
    slug,
    aliases,
    blocks: blocks.filter(isBlockInstance).map((block) => ({
      ...block,
      style: normalizeBlockStyle(block.style),
    })),
  };
}

function assignPageSlugs(pages: SitePage[]): SitePage[] {
  const used = new Set<string>(["", "blog"]);
  const assigned = pages.map((page, index) => {
    if (index === 0) return { ...page, slug: "", aliases: [] };
    let slug = page.slug === "blog" ? "" : page.slug;
    if (!slug || used.has(slug)) slug = uniqueSlug(page.name.trim() ? slugifyPageName(page.name) : "sans-nom", used);
    used.add(slug);
    return { ...page, slug };
  });
  return assigned.map((page, index) => {
    if (index === 0) return page;
    const aliases: string[] = [];
    for (const alias of page.aliases ?? []) {
      if (!alias || alias === page.slug || used.has(alias)) continue;
      used.add(alias);
      aliases.push(alias);
    }
    return { ...page, aliases };
  });
}

function readSiteName(value: object, pages: SitePage[]): string | undefined {
  if ("siteName" in value && typeof value.siteName === "string" && value.siteName.trim()) {
    return value.siteName.trim();
  }
  for (const page of pages) {
    const nav = page.blocks.find((block) => block.type === "nav");
    const brand = nav && typeof nav.props.brand === "string" ? nav.props.brand.trim() : "";
    if (brand) return brand;
  }
  return undefined;
}

function cleanSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  const slug = value.trim().toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : "";
}

function cleanAliases(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const aliases: string[] = [];
  for (const item of value) {
    const slug = cleanSlug(item);
    if (slug && !aliases.includes(slug)) aliases.push(slug);
  }
  return aliases;
}

function uniqueSlug(base: string, used: Set<string>): string {
  let slug = base || "sans-nom";
  let count = 2;
  while (used.has(slug)) {
    slug = `${base || "sans-nom"}-${count}`;
    count += 1;
  }
  return slug;
}

function isBlockInstance(value: unknown): value is BlockInstance {
  if (!value || typeof value !== "object") return false;
  const blockValue = value as BlockInstance;
  return (
    typeof blockValue.id === "string" &&
    blockValue.id.length > 0 &&
    typeof blockValue.type === "string" &&
    !!blockValue.props &&
    typeof blockValue.props === "object" &&
    !Array.isArray(blockValue.props)
  );
}
