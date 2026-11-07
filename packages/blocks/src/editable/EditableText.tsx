import type { ElementType, FocusEvent, KeyboardEvent, MouseEvent } from "react";

type EditableTextProps = {
  as?: ElementType;
  value: string;
  editing?: boolean;
  multiline?: boolean;
  className?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  onEditStart?: () => void;
};

export function EditableText({
  as: Tag = "span",
  value,
  editing = false,
  multiline = false,
  className,
  placeholder,
  onChange,
  onEditStart,
}: EditableTextProps) {
  if (!editing) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      className={["ns-editable", className].filter(Boolean).join(" ")}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline={multiline ? true : undefined}
      data-placeholder={placeholder}
      spellCheck
      onMouseDown={(event: MouseEvent) => event.stopPropagation()}
      onClick={(event: MouseEvent) => event.stopPropagation()}
      onFocus={() => onEditStart?.()}
      onBlur={(event: FocusEvent<HTMLElement>) => onChange?.(event.currentTarget.textContent ?? "")}
      onKeyDown={(event: KeyboardEvent) => {
        if (!multiline && event.key === "Enter") {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.blur();
        }
      }}
    >
      {value}
    </Tag>
  );
}

type EditableItemsProps = {
  items: string[];
  editing?: boolean;
  active?: boolean;
  ordered?: boolean;
  className?: string;
  placeholder?: string;
  addLabel?: string;
  onChange?: (items: string[]) => void;
  onEditStart?: () => void;
};

export function EditableItems({
  items,
  editing = false,
  active = false,
  ordered = false,
  className,
  placeholder = "Élément",
  addLabel = "Ajouter",
  onChange,
  onEditStart,
}: EditableItemsProps) {
  const ListTag = ordered ? "ol" : "ul";

  if (!editing) {
    return (
      <ListTag className={className}>
        {items.map((item, index) => (
          <li key={`${item}-${index}`}>{item}</li>
        ))}
      </ListTag>
    );
  }

  return (
    <ListTag className={className}>
      {items.map((item, index) => (
        <li key={index} className="ns-editable-row">
          <EditableText
            value={item}
            editing
            placeholder={placeholder}
            onEditStart={onEditStart}
            onChange={(next) => {
              const copy = [...items];
              copy[index] = next;
              onChange?.(copy);
            }}
          />
          {active ? (
            <button
              type="button"
              className="ns-editable__remove"
              aria-label="Retirer l’élément"
              onMouseDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onChange?.(items.filter((_, itemIndex) => itemIndex !== index));
              }}
            >
              ×
            </button>
          ) : null}
        </li>
      ))}
      {active ? (
        <li>
          <button
            type="button"
            className="ns-editable__add"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onEditStart?.();
              onChange?.([...items, ""]);
            }}
          >
            {addLabel}
          </button>
        </li>
      ) : null}
    </ListTag>
  );
}
