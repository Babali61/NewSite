import { EditableText } from "../editable/EditableText";
import { joinPair, splitPair } from "../editable/pairs";
import type { BlockComponentProps } from "../types";

export function StatsBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const items = Array.isArray(props.items) ? props.items.map(String) : [];

  function updateItem(index: number, next: string) {
    const copy = [...items];
    copy[index] = next;
    onChangeProp?.("items", copy);
  }

  return (
    <section className="ns-block ns-block--stats">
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
      <div className="ns-block__stats">
        {items.map((item, index) => {
          const [value, label] = splitPair(item);
          if (!editing && !value && !label) return null;
          return (
            <div key={index} className="ns-block__stat">
              <EditableText
                as="strong"
                value={value}
                editing={editing}
                placeholder="12"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(next, label))}
              />
              <EditableText
                as="span"
                value={label}
                editing={editing}
                placeholder="libellé"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(value, next))}
              />
              {editing && active ? (
                <button
                  type="button"
                  className="ns-editable__remove"
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onChangeProp?.("items", items.filter((_, itemIndex) => itemIndex !== index));
                  }}
                >
                  Retirer
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      {editing && active ? (
        <button
          type="button"
          className="ns-editable__add"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onEditStart?.();
            onChangeProp?.("items", [...items, ""]);
          }}
        >
          Ajouter un chiffre
        </button>
      ) : null}
    </section>
  );
}
