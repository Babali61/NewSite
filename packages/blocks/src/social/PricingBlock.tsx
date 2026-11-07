import { EditableText } from "../editable/EditableText";
import { joinPair, splitPair } from "../editable/pairs";
import type { BlockComponentProps } from "../types";

export function PricingBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const note = String(props.note ?? "");
  const items = Array.isArray(props.items) ? props.items.map(String) : [];

  function updateItem(index: number, next: string) {
    const copy = [...items];
    copy[index] = next;
    onChangeProp?.("items", copy);
  }

  return (
    <section className="ns-block ns-block--pricing">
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
      <div className="ns-block__prices">
        {items.map((item, index) => {
          const [name, price] = splitPair(item);
          if (!editing && !name && !price) return null;
          return (
            <div key={index} className="ns-block__price">
              <EditableText
                as="h3"
                value={name}
                editing={editing}
                placeholder="Offre"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(next, price))}
              />
              <EditableText
                as="p"
                value={price}
                editing={editing}
                placeholder="Prix"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(name, next))}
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
      {editing || note ? (
        <EditableText
          as="p"
          className="ns-block__note"
          value={note}
          editing={editing}
          placeholder="Note"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("note", next)}
        />
      ) : null}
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
          Ajouter une offre
        </button>
      ) : null}
    </section>
  );
}
