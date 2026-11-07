import { getBlockDefinition } from "@newsite/blocks";
import { useState, type ReactNode } from "react";
import { uploadImage } from "../lib/api";
import {
  normalizeBlockStyle,
  normalizePageLayout,
  siteBrand,
  type BlockAlign,
  type BlockBackground,
  type BlockInstance,
  type BlockLayout,
  type BlockMediaRatio,
  type BlockMediaSize,
  type BlockPadding,
  type BlockGlow,
  type BlockRadius,
  type BlockShadow,
  type BlockStyle,
  type BlockWidth,
  type DocumentTheme,
  type PageDocument,
  type PageGap,
  type PageLayout,
  type PageLight,
  type PageWidth,
} from "@newsite/document";

type PropertiesPanelProps = {
  page: PageDocument;
  selectedId: string | null;
  onChangeBlock: (id: string, props: Record<string, unknown>) => void;
  onChangeStyle: (id: string, style: BlockStyle) => void;
  onChangeLayout: (layout: PageLayout) => void;
  onRenamePage: (name: string) => void;
  onAskRemove: () => void;
  onConfirmRemove: () => void;
  onCancelRemove: () => void;
  confirmRemove: boolean;
  isHome: boolean;
  pageSlug: string;
  onRefreshSlug: () => void;
  pageName: string;
  onChangeSiteName: (siteName: string) => void;
  onChangeTheme: (theme: DocumentTheme) => void;
  article?: { title: string; date: string } | null;
  onRenameArticle?: (title: string) => void;
  onChangeArticleDate?: (date: string) => void;
  onRemoveArticle?: () => void;
};

export function PropertiesPanel({
  page,
  selectedId,
  onChangeBlock,
  onChangeStyle,
  onChangeLayout,
  onRenamePage,
  onAskRemove,
  onConfirmRemove,
  onCancelRemove,
  confirmRemove,
  isHome,
  pageSlug,
  onRefreshSlug,
  pageName,
  onChangeSiteName,
  onChangeTheme,
  article = null,
  onRenameArticle,
  onChangeArticleDate,
  onRemoveArticle,
}: PropertiesPanelProps) {
  const block = page.blocks.find((item) => item.id === selectedId) ?? null;
  const definition = block ? getBlockDefinition(block.type) : undefined;

  const style = block ? normalizeBlockStyle(block.style) : null;
  const layout = normalizePageLayout(page.layout);

  return (
    <aside className="editor-panel editor-panel--right" aria-label="Propriétés">
      <h2>Propriétés</h2>
      <p>
        {block
          ? "Le bloc choisi est en haut. Le reste du site est rangé en dessous."
          : "Choisis un bloc sur la page pour son texte et ses effets."}
      </p>
      <div className="prop-stack" key={block?.id ?? "site"}>
        {block && definition ? (
          <Section title={definition.label} startOpen>
            <BlockFields
              block={block}
              schema={definition.schema}
              onChange={(props) => onChangeBlock(block.id, props)}
            />
          </Section>
        ) : null}
        {block && !definition ? <p>Ce bloc n’a pas de champs de texte.</p> : null}
        {block && style ? (
          <Section title="Mise en page" startOpen={false}>
            <LayoutFields
              blockType={block.type}
              style={style}
              onChange={(next) => onChangeStyle(block.id, next)}
            />
          </Section>
        ) : null}
        {block && style ? (
          <Section title="Habillage" startOpen={false}>
            <SurfaceFields style={style} onChange={(next) => onChangeStyle(block.id, next)} />
          </Section>
        ) : null}
        {block && style ? (
          <Section title="Effet du bloc" startOpen>
            <EffectFields style={style} onChange={(next) => onChangeStyle(block.id, next)} />
          </Section>
        ) : null}
        <Section title="Site" startOpen={!block}>
          <SiteFields
            layout={layout}
            siteName={siteBrand(page)}
            theme={page.theme}
            onChangeLayout={onChangeLayout}
            onChangeSiteName={onChangeSiteName}
            onChangeTheme={onChangeTheme}
          />
        </Section>
        <Section title="Lumière" startOpen>
          <EffectPicker
            label="Lumière du site"
            kind="light"
            value={layout.light}
            options={pageLightOptions}
            onChange={(light) => onChangeLayout({ ...layout, light })}
          />
        </Section>
        <Section title={article ? "Article" : "Page"} startOpen={false}>
          {article && onRenameArticle && onChangeArticleDate && onRemoveArticle ? (
            <ArticleFields
              title={article.title}
              date={article.date}
              onRename={onRenameArticle}
              onChangeDate={onChangeArticleDate}
              onRemove={onRemoveArticle}
            />
          ) : (
            <PageFields
              pageName={pageName}
              isHome={isHome}
              pageSlug={pageSlug}
              confirmRemove={confirmRemove}
              onRename={onRenamePage}
              onAskRemove={onAskRemove}
              onConfirmRemove={onConfirmRemove}
              onCancelRemove={onCancelRemove}
              onRefreshSlug={onRefreshSlug}
            />
          )}
        </Section>
      </div>
    </aside>
  );
}

function BlockFields({
  block,
  schema,
  onChange,
}: {
  block: BlockInstance;
  schema: { key: string; label: string; kind: "text" | "textarea" | "list" }[];
  onChange: (props: Record<string, unknown>) => void;
}) {
  const [uploadError, setUploadError] = useState<string | null>(null);

  function update(key: string, value: unknown) {
    onChange({ ...block.props, [key]: value });
  }

  async function upload(file: File | undefined, apply: (url: string) => void) {
    if (!file) return;
    setUploadError(null);
    try {
      apply(await uploadImage(file));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Le téléversement a échoué.");
    }
  }

  return (
    <form className="prop-form" onSubmit={(event) => event.preventDefault()}>
      {schema.map((field) => {
        if (field.kind === "list") {
          const rawItems = block.props[field.key];
          const items = Array.isArray(rawItems) ? rawItems.map(String) : [];
          const imageList = field.key === "images";
          return (
            <label key={field.key}>
              {field.label}
              <textarea
                value={items.join("\n")}
                rows={4}
                onChange={(event) => update(field.key, event.target.value.split("\n"))}
              />
              <span className="prop-form__hint">
                {imageList ? "Une adresse par ligne, ou une image depuis l’ordinateur." : "Une ligne par élément."}
              </span>
              {imageList ? (
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  aria-label="Téléverser une image"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    void upload(file, (url) => update(field.key, [...items.filter(Boolean), url]));
                  }}
                />
              ) : null}
            </label>
          );
        }

        const value = String(block.props[field.key] ?? "");
        if (field.kind === "textarea") {
          return (
            <label key={field.key}>
              {field.label}
              <textarea value={value} rows={4} onChange={(event) => update(field.key, event.target.value)} />
            </label>
          );
        }

        return (
          <label key={field.key}>
            {field.key === "imageUrl" ? "Image" : field.label}
            <input type="text" value={value} placeholder={field.key === "imageUrl" ? "Adresse web" : undefined} onChange={(event) => update(field.key, event.target.value)} />
            {field.key === "imageUrl" ? (
              <input
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                aria-label="Téléverser une image"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void upload(file, (url) => update(field.key, url));
                }}
              />
            ) : null}
          </label>
        );
      })}
      {uploadError ? <p className="prop-form__hint">{uploadError}</p> : null}
    </form>
  );
}

function ArticleFields({
  title,
  date,
  onRename,
  onChangeDate,
  onRemove,
}: {
  title: string;
  date: string;
  onRename: (title: string) => void;
  onChangeDate: (date: string) => void;
  onRemove: () => void;
}) {
  return (
    <form className="prop-form" onSubmit={(event) => event.preventDefault()}>
      <label>
        Titre
        <input type="text" value={title} onChange={(event) => onRename(event.target.value)} />
      </label>
      <label>
        Date
        <input type="date" value={date} onChange={(event) => onChangeDate(event.target.value)} />
      </label>
      <button type="button" className="page-remove" onClick={onRemove}>
        Retirer l’article
      </button>
    </form>
  );
}

const alignOptions: { id: BlockAlign; label: string }[] = [
  { id: "left", label: "Gauche" },
  { id: "center", label: "Centre" },
  { id: "right", label: "Droite" },
];

const backgroundOptions: { id: BlockBackground; label: string }[] = [
  { id: "none", label: "Aucun" },
  { id: "surface", label: "Surface" },
  { id: "primary", label: "Couleur" },
  { id: "custom", label: "Perso" },
];

const paddingOptions: { id: BlockPadding; label: string }[] = [
  { id: "none", label: "Aucun" },
  { id: "sm", label: "Petit" },
  { id: "md", label: "Moyen" },
  { id: "lg", label: "Grand" },
];

const radiusOptions: { id: BlockRadius; label: string }[] = [
  { id: "none", label: "Aucun" },
  { id: "sm", label: "Léger" },
  { id: "md", label: "Moyen" },
  { id: "lg", label: "Fort" },
];

const layoutOptions: { id: BlockLayout; label: string }[] = [
  { id: "stack", label: "Empilé" },
  { id: "half", label: "1/2" },
  { id: "third", label: "1/3" },
  { id: "wide", label: "2/3" },
];

const pageWidthOptions: { id: PageWidth; label: string }[] = [
  { id: "sm", label: "Étroite" },
  { id: "md", label: "Normale" },
  { id: "lg", label: "Large" },
  { id: "full", label: "Pleine" },
];

const pageGapOptions: { id: PageGap; label: string }[] = [
  { id: "sm", label: "Serré" },
  { id: "md", label: "Normal" },
  { id: "lg", label: "Aéré" },
];

const pageLightOptions: { id: PageLight; label: string }[] = [
  { id: "none", label: "Aucune" },
  { id: "soft", label: "Douce" },
  { id: "strong", label: "Marquée" },
];

const shadowOptions: { id: BlockShadow; label: string }[] = [
  { id: "none", label: "Aucune" },
  { id: "soft", label: "Douce" },
  { id: "lift", label: "Flottante" },
];

const glowOptions: { id: BlockGlow; label: string }[] = [
  { id: "none", label: "Aucune" },
  { id: "soft", label: "Douce" },
  { id: "strong", label: "Forte" },
];

const widthOptions: { id: BlockWidth; label: string }[] = [
  { id: "sm", label: "Étroite" },
  { id: "md", label: "Moyenne" },
  { id: "lg", label: "Large" },
  { id: "full", label: "Pleine" },
];

const mediaSizeOptions: { id: BlockMediaSize; label: string }[] = [
  { id: "sm", label: "Petite" },
  { id: "md", label: "Moyenne" },
  { id: "lg", label: "Grande" },
  { id: "full", label: "Pleine" },
];

const ratioOptions: { id: BlockMediaRatio; label: string }[] = [
  { id: "landscape", label: "Paysage" },
  { id: "square", label: "Carré" },
  { id: "portrait", label: "Portrait" },
];

const mediaBlockTypes = new Set(["image", "imageText", "gallery", "video"]);

function LayoutFields({
  blockType,
  style,
  onChange,
}: {
  blockType: string;
  style: BlockStyle;
  onChange: (style: BlockStyle) => void;
}) {
  const showsMedia = mediaBlockTypes.has(blockType);
  const mediaLabel = blockType === "video" ? "Taille de la vidéo" : "Taille de l’image";

  return (
    <>
      <ChoiceGroup
        label="Disposition"
        value={style.layout}
        options={layoutOptions}
        onChange={(layout) => onChange({ ...style, layout })}
      />
      <ChoiceGroup
        label="Largeur"
        value={style.width}
        options={widthOptions}
        onChange={(width) => onChange({ ...style, width })}
      />
      {showsMedia ? (
        <ChoiceGroup
          label={mediaLabel}
          value={style.media}
          options={mediaSizeOptions}
          onChange={(media) => onChange({ ...style, media })}
        />
      ) : null}
      {showsMedia ? (
        <ChoiceGroup
          label="Format"
          value={style.ratio}
          options={ratioOptions}
          onChange={(ratio) => onChange({ ...style, ratio })}
        />
      ) : null}
      <ChoiceGroup
        label="Alignement"
        value={style.align}
        options={alignOptions}
        onChange={(align) => onChange({ ...style, align })}
      />
    </>
  );
}

function SurfaceFields({ style, onChange }: { style: BlockStyle; onChange: (style: BlockStyle) => void }) {
  return (
    <>
      <ChoiceGroup
        label="Fond"
        value={style.background}
        options={backgroundOptions}
        onChange={(background) => onChange({ ...style, background })}
      />
      {style.background === "custom" ? (
        <label className="color-field">
          <span>Couleur de fond</span>
          <input
            type="color"
            value={style.backgroundColor}
            aria-label="Couleur de fond du bloc"
            onChange={(event) => onChange({ ...style, backgroundColor: event.target.value })}
          />
        </label>
      ) : null}
      <ChoiceGroup
        label="Marge interne"
        value={style.padding}
        options={paddingOptions}
        onChange={(padding) => onChange({ ...style, padding })}
      />
      <ChoiceGroup
        label="Coins"
        value={style.radius}
        options={radiusOptions}
        onChange={(radius) => onChange({ ...style, radius })}
      />
    </>
  );
}

function EffectFields({ style, onChange }: { style: BlockStyle; onChange: (style: BlockStyle) => void }) {
  return (
    <>
      <EffectPicker
        label="Ombre"
        kind="shadow"
        value={style.shadow}
        options={shadowOptions}
        onChange={(shadow) => onChange({ ...style, shadow })}
      />
      <EffectPicker
        label="Lueur"
        kind="glow"
        value={style.glow}
        options={glowOptions}
        onChange={(glow) => onChange({ ...style, glow })}
      />
    </>
  );
}

function SiteFields({
  layout,
  siteName,
  theme,
  onChangeLayout,
  onChangeSiteName,
  onChangeTheme,
}: {
  layout: PageLayout;
  siteName: string;
  theme: DocumentTheme;
  onChangeLayout: (layout: PageLayout) => void;
  onChangeSiteName: (siteName: string) => void;
  onChangeTheme: (theme: DocumentTheme) => void;
}) {
  return (
    <>
      <label>
        Nom du site
        <input type="text" value={siteName} onChange={(event) => onChangeSiteName(event.target.value)} />
      </label>
      <ColorField
        label="Principale"
        value={theme.colorPrimary}
        onChange={(colorPrimary) => onChangeTheme({ ...theme, colorPrimary })}
      />
      <ColorField
        label="Texte"
        value={theme.colorText}
        onChange={(colorText) => onChangeTheme({ ...theme, colorText })}
      />
      <ColorField
        label="Fond"
        value={theme.colorBg}
        onChange={(colorBg) => onChangeTheme({ ...theme, colorBg })}
      />
      <ChoiceGroup
        label="Largeur"
        value={layout.width}
        options={pageWidthOptions}
        onChange={(width) => onChangeLayout({ ...layout, width })}
      />
      <ChoiceGroup
        label="Espacement"
        value={layout.gap}
        options={pageGapOptions}
        onChange={(gap) => onChangeLayout({ ...layout, gap })}
      />
    </>
  );
}

function PageFields({
  pageName,
  isHome,
  pageSlug,
  confirmRemove,
  onRename,
  onAskRemove,
  onConfirmRemove,
  onCancelRemove,
  onRefreshSlug,
}: {
  pageName: string;
  isHome: boolean;
  pageSlug: string;
  confirmRemove: boolean;
  onRename: (name: string) => void;
  onAskRemove: () => void;
  onConfirmRemove: () => void;
  onCancelRemove: () => void;
  onRefreshSlug: () => void;
}) {
  const address = isHome ? "racine du site" : `/${pageSlug}`;
  return (
    <>
      <label>
        Nom de la page
        <input type="text" value={pageName} onChange={(event) => onRename(event.target.value)} />
        <span className="prop-form__hint">Le menu reprend ce nom. L’adresse ne change pas toute seule.</span>
      </label>
      <p className="prop-form__hint">Adresse : {address}</p>
      {isHome ? (
        <p className="prop-form__hint">L’accueil reste la première page.</p>
      ) : (
        <button type="button" className="page-remove" onClick={onRefreshSlug}>
          Reprendre le nom dans l’adresse
        </button>
      )}
      {!isHome && !confirmRemove ? (
        <button type="button" className="page-remove" onClick={onAskRemove}>
          Retirer cette page
        </button>
      ) : null}
      {!isHome && confirmRemove ? (
        <div className="template-confirm" role="group" aria-label="Confirmer le retrait">
          <span>Retirer « {pageName.trim() || "Sans nom"} » ?</span>
          <button type="button" className="is-primary" onClick={onConfirmRemove}>
            Retirer
          </button>
          <button type="button" onClick={onCancelRemove}>
            Annuler
          </button>
        </div>
      ) : null}
    </>
  );
}

function Section({ title, startOpen, children }: { title: string; startOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <details className="prop-section" open={open}>
      <summary
        onClick={(event) => {
          event.preventDefault();
          setOpen((current) => !current);
        }}
      >
        {title}
      </summary>
      <div className="prop-section__body">{children}</div>
    </details>
  );
}

function EffectPicker<T extends string>({
  label,
  kind,
  value,
  options,
  onChange,
}: {
  label: string;
  kind: "light" | "shadow" | "glow";
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="effect-picker">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            data-kind={kind}
            data-level={option.id}
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            <span className="effect-picker__stage" aria-hidden="true" />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="color-field">
      <span>{label}</span>
      <input type="color" value={value} aria-label={label} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
