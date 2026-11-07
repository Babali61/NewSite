import type { BlockComponentProps } from "../types";
import { EditableText } from "../editable/EditableText";

export function FooterBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const text = String(props.text ?? "");

  return (
    <footer className="ns-block ns-block--footer">
      <EditableText
        as="p"
        value={text}
        editing={editing}
        placeholder="Pied de page"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("text", next)}
      />
    </footer>
  );
}
