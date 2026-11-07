import { useEffect, useState } from "react";
import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function ImageTextBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const imageUrl = String(props.imageUrl ?? "");
  const title = String(props.title ?? "");
  const body = String(props.body ?? "");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  const showImage = imageUrl.length > 0 && !failed;

  return (
    <section className="ns-block ns-block--image-text">
      <div className="ns-block__image-edit">
        {showImage ? (
          <img src={imageUrl} alt={title} onError={() => setFailed(true)} />
        ) : (
          <div className="ns-block__image-placeholder">Image</div>
        )}
        {editing && active ? (
          <input
            type="url"
            className="ns-block__image-url"
            value={imageUrl}
            placeholder="Adresse de l’image"
            aria-label="Adresse de l’image"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            onFocus={() => onEditStart?.()}
            onChange={(event) => onChangeProp?.("imageUrl", event.target.value)}
          />
        ) : null}
      </div>
      <div className="ns-block__copy">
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
        {editing || body ? (
          <EditableText
            as="p"
            value={body}
            editing={editing}
            multiline
            placeholder="Texte"
            onEditStart={onEditStart}
            onChange={(next) => onChangeProp?.("body", next)}
          />
        ) : null}
      </div>
    </section>
  );
}
