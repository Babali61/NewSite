import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function VideoBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const title = String(props.title ?? "");
  const url = String(props.url ?? "");
  const embed = embedUrl(url);

  return (
    <section className="ns-block ns-block--video">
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
      {embed ? (
        <iframe src={embed} title={title || "Vidéo"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      ) : (
        <div className="ns-block__image-placeholder">Vidéo YouTube ou Vimeo</div>
      )}
      {editing && active ? (
        <input
          type="url"
          className="ns-block__image-url"
          value={url}
          placeholder="Lien YouTube ou Vimeo"
          aria-label="Lien de la vidéo"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
          onFocus={() => onEditStart?.()}
          onChange={(event) => onChangeProp?.("url", event.target.value)}
        />
      ) : null}
    </section>
  );
}

function embedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === "vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${encodeURIComponent(id)}` : null;
    }
  } catch {
    return null;
  }
  return null;
}
