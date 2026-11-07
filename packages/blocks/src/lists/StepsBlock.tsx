import { EditableItems, EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function StepsBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const items = Array.isArray(props.items) ? props.items.map(String) : [];

  return (
    <section className="ns-block ns-block--steps">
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
      <EditableItems
        items={items}
        editing={editing}
        active={active}
        ordered
        placeholder="Étape"
        addLabel="Ajouter une étape"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("items", next)}
      />
    </section>
  );
}
