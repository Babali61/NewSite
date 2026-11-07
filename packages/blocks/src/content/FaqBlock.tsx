import { EditableText } from "../editable/EditableText";
import { joinPair, splitPair } from "../editable/pairs";
import type { BlockComponentProps } from "../types";

export function FaqBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const items = Array.isArray(props.items) ? props.items.map(String) : [];

  function updateItem(index: number, next: string) {
    const copy = [...items];
    copy[index] = next;
    onChangeProp?.("items", copy);
  }

  return (
    <section className="ns-block ns-block--faq">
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
      <div className="ns-block__faq-list">
        {items.map((item, index) => {
          const [question, answer] = splitPair(item);
          if (!editing && !question && !answer) return null;
          return (
            <div key={index} className="ns-block__faq-item">
              <EditableText
                as="h3"
                value={question}
                editing={editing}
                placeholder="Question"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(next, answer))}
              />
              <EditableText
                as="p"
                value={answer}
                editing={editing}
                multiline
                placeholder="Réponse"
                onEditStart={onEditStart}
                onChange={(next) => updateItem(index, joinPair(question, next))}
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
          Ajouter une question
        </button>
      ) : null}
    </section>
  );
}
