import { useEffect, useState } from "react";
import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function ImageBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const imageUrl = String(props.imageUrl ?? "");
  const caption = String(props.caption ?? "");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  const showImage = imageUrl.length > 0 && !failed;

  return (
    <figure className="ns-block ns-block--image">
      {showImage ? (
        <img src={imageUrl} alt={caption} onError={() => setFailed(true)} />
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
      {editing || caption ? (
        <EditableText
          as="figcaption"
          value={caption}
          editing={editing}
          placeholder="Légende"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("caption", next)}
        />
      ) : null}
    </figure>
  );
}
