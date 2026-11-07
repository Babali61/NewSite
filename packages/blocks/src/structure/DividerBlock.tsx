import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function DividerBlock({ props, editing, onChangeProp, onEditStart }: BlockComponentProps) {
  const label = String(props.label ?? "");

  return (
    <div className="ns-block ns-block--divider" role="separator">
      {editing || label ? (
        <EditableText
          value={label}
          editing={editing}
          placeholder="Séparateur"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("label", next)}
        />
      ) : null}
    </div>
  );
}
