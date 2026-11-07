import type { BlockComponentProps } from "../types";
import { EditableText } from "../editable/EditableText";

export function CtaBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const label = String(props.label ?? "");

  return (
    <section className="ns-block ns-block--cta">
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
      {editing || label ? (
        <EditableText
          as="span"
          className="ns-block__cta"
          value={label}
          editing={editing}
          placeholder="Bouton"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("label", next)}
        />
      ) : null}
    </section>
  );
}
