import { getBlockDefinition, listBlockGroups } from "@newsite/blocks";
import type { BlockType } from "@newsite/document";
import { useDraggable } from "@dnd-kit/core";

type BlockPaletteProps = {
  onAdd: (type: BlockType) => void;
};

export function BlockPalette({ onAdd }: BlockPaletteProps) {
  return (
    <div className="block-palette" aria-label="Bibliothèque de blocs">
      {listBlockGroups().map((group) => (
        <details key={group.id} className="block-palette__folder" open>
          <summary>{group.label}</summary>
          <ul>
            {group.types.map((type) => (
              <PaletteItem key={type} type={type} onAdd={onAdd} />
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

function PaletteItem({ type, onAdd }: { type: BlockType; onAdd: (type: BlockType) => void }) {
  const label = getBlockDefinition(type)?.label ?? type;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${type}`,
    data: { origin: "palette", type },
  });

  return (
    <li>
      <button
        type="button"
        ref={setNodeRef}
        className={isDragging ? "block-palette__item is-dragging" : "block-palette__item"}
        onClick={() => onAdd(type)}
        {...listeners}
        {...attributes}
      >
        <span className="block-palette__label">{label}</span>
        <span className="block-palette__hint">Glisser</span>
      </button>
    </li>
  );
}
