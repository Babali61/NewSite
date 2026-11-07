export type SiteMenuPage = {
  id: string;
  name: string;
  slug: string;
};

type SiteMenuProps = {
  brand: string;
  pages: SiteMenuPage[];
  currentSlug: string;
  linkBase?: string;
  onSelect?: (pageId: string) => void;
};

/** Menu commun, construit à partir des pages du site. */
export function SiteMenu({ brand, pages, currentSlug, linkBase = "", onSelect }: SiteMenuProps) {
  return (
    <nav className="ns-block ns-block--nav ns-site-menu" aria-label="Pages du site">
      <strong className="ns-block__brand">{brand}</strong>
      <ul className="ns-block__links">
        {pages.map((page) => {
          const label = page.name.trim() || "Sans nom";
          const current = page.slug === currentSlug;
          if (onSelect) {
            return (
              <li key={page.id}>
                <button type="button" aria-current={current ? "page" : undefined} onClick={() => onSelect(page.id)}>
                  {label}
                </button>
              </li>
            );
          }
          const href = page.slug ? `${linkBase}/${page.slug}` : linkBase;
          return (
            <li key={page.id}>
              <a href={href} aria-current={current ? "page" : undefined}>
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
