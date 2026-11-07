import type { BlockComponentProps } from "../types";
import { EditableItems, EditableText } from "../editable/EditableText";

export function FeaturesBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const rawItems = Array.isArray(props.items) ? props.items.map(String) : [];
  const items = editing ? rawItems : rawItems.filter((item) => item.trim().length > 0);

  return (
    <section className="ns-block ns-block--features">
      {editing || title ? (
        <EditableText
          as="h2"
          value={title}
          editing={editing}
          placeholder="Titre"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("title", next)}
        />
      ) : null}
      {editing || items.length > 0 ? (
        <EditableItems
          items={items}
          editing={editing}
          active={active}
          placeholder="Élément"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("items", next)}
        />
      ) : null}
    </section>
  );
}
