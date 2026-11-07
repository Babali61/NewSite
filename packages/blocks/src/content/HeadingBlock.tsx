import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function HeadingBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const eyebrow = String(props.eyebrow ?? "");
  const title = String(props.title ?? "");

  return (
    <header className="ns-block ns-block--heading">
      {editing || eyebrow ? (
        <EditableText
          as="p"
          className="ns-block__eyebrow"
          value={eyebrow}
          editing={editing}
          placeholder="Surtitre"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("eyebrow", next)}
        />
      ) : null}
      <EditableText
        as="h2"
        value={title}
        editing={editing}
        placeholder="Titre"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("title", next)}
      />
    </header>
  );
}
