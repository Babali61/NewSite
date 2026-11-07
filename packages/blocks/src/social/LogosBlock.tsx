import { EditableItems, EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function LogosBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const items = Array.isArray(props.items) ? props.items.map(String) : [];

  return (
    <section className="ns-block ns-block--logos">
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
      {!editing ? (
        <ul>
          {items.filter(Boolean).map((item, index) => (
            <li key={index}>{isUrl(item) ? <img src={item} alt="" /> : item}</li>
          ))}
        </ul>
      ) : (
        <EditableItems
          items={items}
          editing={editing}
          active={active}
          placeholder="Nom ou adresse du logo"
          addLabel="Ajouter un logo"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("items", next)}
        />
      )}
    </section>
  );
}

function isUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}
