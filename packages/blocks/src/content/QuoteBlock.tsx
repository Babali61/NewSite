import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function QuoteBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const text = String(props.text ?? "");
  const author = String(props.author ?? "");

  return (
    <blockquote className="ns-block ns-block--quote">
      <EditableText
        as="p"
        value={text}
        editing={editing}
        multiline
        placeholder="Citation"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("text", next)}
      />
      {editing || author ? (
        <EditableText
          as="cite"
          value={author}
          editing={editing}
          placeholder="Auteur"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("author", next)}
        />
      ) : null}
    </blockquote>
  );
}
