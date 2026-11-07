import { EditableItems, EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function GalleryBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const images = Array.isArray(props.images) ? props.images.map(String) : [];

  return (
    <section className="ns-block ns-block--gallery">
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
      <div className="ns-block__gallery">
        {images.map((url, index) => (
          <figure key={index}>
            {url ? <img src={url} alt="" /> : <div className="ns-block__image-placeholder">Image</div>}
          </figure>
        ))}
      </div>
      {editing ? (
        <EditableItems
          items={images}
          editing={editing}
          active={active}
          placeholder="Adresse de l’image"
          addLabel="Ajouter une image"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("images", next)}
        />
      ) : null}
    </section>
  );
}
