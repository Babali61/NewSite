import type { BlockComponentProps } from "../types";
import { EditableText } from "../editable/EditableText";

export function TextBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const body = String(props.body ?? "");

  return (
    <section className="ns-block ns-block--text">
      <EditableText
        as="p"
        value={body}
        editing={editing}
        multiline
        placeholder="Écris le texte ici"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("body", next)}
      />
    </section>
  );
}
