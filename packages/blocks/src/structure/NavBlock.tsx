import type { BlockComponentProps } from "../types";
import { EditableItems, EditableText } from "../editable/EditableText";

export function NavBlock({ props, editing, active, onChangeProp, onEditStart, pages = [], hrefFor }: BlockComponentProps) {
  const brand = String(props.brand ?? "");
  const links = Array.isArray(props.links) ? props.links.map(String) : [];
  const visibleLinks = editing ? links : links.filter((link) => link.trim().length > 0);

  return (
    <nav className="ns-block ns-block--nav" aria-label="Navigation">
      <EditableText
        as="strong"
        className="ns-block__brand"
        value={editing ? brand : brand || "Mon site"}
        editing={editing}
        placeholder="Nom du site"
        onEditStart={onEditStart}
        onChange={(next) => onChangeProp?.("brand", next)}
      />
      {editing ? (
        <EditableItems
          className="ns-block__links"
          items={visibleLinks}
          editing={editing}
          active={active}
          placeholder="Nom d’une page"
          onEditStart={onEditStart}
          onChange={(next) => onChangeProp?.("links", next)}
        />
      ) : (
        <ul className="ns-block__links">
          {visibleLinks.map((link, index) => {
            const href = hrefFor ? pageHref(pages, link, hrefFor) : null;
            return <li key={`${link}-${index}`}>{href ? <a href={href}>{link}</a> : link}</li>;
          })}
        </ul>
      )}
    </nav>
  );
}

function pageHref(pages: { name: string; slug: string }[], label: string, hrefFor: (slug: string) => string): string | null {
  const key = fold(label);
  if (!key) return null;
  const page = pages.find((item) => fold(item.name) === key || (item.slug !== "" && item.slug === key));
  if (!page) return null;
  return hrefFor(page.slug);
}

function fold(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("fr")
    .replace(/['’`´]/g, "");
}
