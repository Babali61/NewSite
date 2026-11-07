import { EditableText } from "../editable/EditableText";
import { joinPair, splitPair } from "../editable/pairs";
import type { BlockComponentProps } from "../types";

export function TestimonialsBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const items = Array.isArray(props.items) ? props.items.map(String) : [];

  function updateItem(index: number, next: string) {
    const copy = [...items];
    copy[index] = next;
    onChangeProp?.("items", copy);
  }

  return (
    <section className="ns-block ns-block--testimonials">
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
      <div className="ns-block__quotes">
        {items.map((item, index) => {
          const [quote, author] = splitPair(item);
          if (!editing && !quote && !author) return null;
          return (
            <blockquote key={index}>
              <EditableText
                as="p"
                value={quote}
                editing={editing}
                multiline
                placeholder="Témoignage"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(next, author))}
              />
              <EditableText
                as="cite"
                value={author}
                editing={editing}
                placeholder="Nom"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(quote, next))}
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
            </blockquote>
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
          Ajouter un témoignage
        </button>
      ) : null}
    </section>
  );
}
