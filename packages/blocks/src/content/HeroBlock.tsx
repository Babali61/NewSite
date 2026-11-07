import type { BlockComponentProps } from "../types";
import { EditableText } from "../editable/EditableText";

export function HeroBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const subtitle = String(props.subtitle ?? "");

  return (
    <section className="ns-block ns-block--hero">
      <EditableText
        as="h1"
        value={title}
        editing={editing}
        placeholder="Titre"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("title", next)}
      />
      {editing || subtitle ? (
        <EditableText
          as="p"
          value={subtitle}
          editing={editing}
          multiline
          placeholder="Sous-titre"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("subtitle", next)}
        />
      ) : null}
    </section>
  );
}
