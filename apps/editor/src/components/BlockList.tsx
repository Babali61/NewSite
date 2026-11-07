import { BlockView, SiteMenu } from "@newsite/render";
import { getBlockDefinition } from "@newsite/blocks";
import { normalizeBlockStyle, normalizePageLayout, type BlockInstance, type PageLayout, type SitePage } from "@newsite/document";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CSSProperties } from "react";

type BlockListProps = {
  blocks: BlockInstance[];
  layout?: PageLayout;
  pages: SitePage[];
  currentPageId: string;
  brand: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSelectPage: (id: string) => void;
  onChangeBlock: (id: string, props: Record<string, unknown>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
};

/**
 * Page éditable : chaque bloc est déplaçable (@dnd-kit Sortable).
 * La zone entière accepte un dépôt depuis la bibliothèque.
 */
export function BlockList({
  blocks,
  layout,
  pages,
  currentPageId,
  brand,
  selectedId,
  onSelect,
  onSelectPage,
  onChangeBlock,
  onRemove,
  onMove,
}: BlockListProps) {
  const pageLayout = normalizePageLayout(layout);
  const current = pages.find((page) => page.id === currentPageId) ?? pages[0];
  const { setNodeRef, isOver } = useDroppable({ id: "canvas" });

  return (
    <div
      ref={setNodeRef}
      className={isOver ? "editor-preview editor-preview--over" : "editor-preview"}
      data-dnd-ready="true"
      data-light={pageLayout.light}
      aria-label="Aperçu de la page"
    >
      <div className="ns-page" data-width={pageLayout.width} data-gap={pageLayout.gap}>
        {current ? (
          <SiteMenu
            brand={brand}
            pages={pages}
            currentSlug={current.slug}
            onSelect={onSelectPage}
          />
        ) : null}
        <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
          {blocks.length === 0 ? (
            <p className="editor-preview__empty">
              Aucun bloc. Glisse-en un depuis la bibliothèque, ou clique sur un type pour l’ajouter.
            </p>
          ) : (
            blocks.map((block, index) => (
              <SortableBlock
                key={block.id}
                block={block}
                selected={block.id === selectedId}
                canMoveUp={index > 0}
                canMoveDown={index < blocks.length - 1}
                onSelect={onSelect}
                onChangeBlock={onChangeBlock}
                onRemove={onRemove}
                onMove={onMove}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}

function SortableBlock({
  block,
  selected,
  canMoveUp,
  canMoveDown,
  onSelect,
  onChangeBlock,
  onRemove,
  onMove,
}: {
  block: BlockInstance;
  selected: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onSelect: (id: string) => void;
  onChangeBlock: (id: string, props: Record<string, unknown>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
    data: { origin: "canvas" },
  });
  const label = getBlockDefinition(block.type)?.label ?? block.type;
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={["sortable-block", selected ? "is-selected" : "", isDragging ? "is-dragging" : ""]
        .filter(Boolean)
        .join(" ")}
      data-block-id={block.id}
      data-layout={normalizeBlockStyle(block.style).layout}
      data-selected={selected ? "true" : "false"}
      onClick={() => onSelect(block.id)}
    >
      <div className="sortable-block__bar">
        <button
          type="button"
          className="sortable-block__handle"
          aria-label={`Déplacer ${label}`}
          {...attributes}
          {...listeners}
        >
          <span aria-hidden="true">⠿</span>
        </button>
        <span className="sortable-block__type">{label}</span>
        <button
          type="button"
          className="sortable-block__move"
          disabled={!canMoveUp}
          aria-label={`Monter ${label}`}
          onClick={(event) => {
            event.stopPropagation();
            onMove(block.id, -1);
          }}
        >
          Monter
        </button>
        <button
          type="button"
          className="sortable-block__move"
          disabled={!canMoveDown}
          aria-label={`Descendre ${label}`}
          onClick={(event) => {
            event.stopPropagation();
            onMove(block.id, 1);
          }}
        >
          Descendre
        </button>
        <button
          type="button"
          className="sortable-block__remove"
          onClick={(event) => {
            event.stopPropagation();
            onRemove(block.id);
          }}
          aria-label={`Retirer ${label}`}
        >
          Retirer
        </button>
      </div>
      <BlockView
        block={block}
        editing
        active={selected}
        onEditStart={() => onSelect(block.id)}
        onChangeProp={(key, value) => onChangeBlock(block.id, { ...block.props, [key]: value })}
      />
    </article>
  );
}
