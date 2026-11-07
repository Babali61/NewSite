import { useEffect, useState } from "react";
import { AccountScreen } from "./components/AccountScreen";
import { EditorApp } from "./components/EditorApp";
import { PreviewScreen, PublicSite } from "./components/SiteView";
import { fetchAccount, logout, type Account } from "./lib/api";

type Route =
  | { name: "editor" }
  | { name: "preview"; pageSlug: string }
  | { name: "public"; slug: string; pageSlug: string };

function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/preview") return { name: "preview", pageSlug: "" };
  if (path.startsWith("/preview/")) {
    const pageSlug = decodeURIComponent(path.slice("/preview/".length));
    return { name: "preview", pageSlug };
  }
  if (path.startsWith("/s/")) {
    const rest = decodeURIComponent(path.slice(3));
    const slash = rest.indexOf("/");
    if (slash === -1) return { name: "public", slug: rest, pageSlug: "" };
    const slug = rest.slice(0, slash);
    const pageSlug = rest.slice(slash + 1);
    if (slug) return { name: "public", slug, pageSlug };
  }
  return { name: "editor" };
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function navigate(pathname: string) {
    window.history.pushState({}, "", pathname);
    setRoute(parseRoute(pathname));
  }

  if (route.name === "preview") {
    return <PreviewScreen pageSlug={route.pageSlug} onBack={() => navigate("/")} />;
  }

  if (route.name === "public") {
    return <PublicSite slug={route.slug} pageSlug={route.pageSlug} />;
  }

  return <EditorEntry onPreview={(pageSlug) => navigate(pageSlug ? `/preview/${pageSlug}` : "/preview")} />;
}

function EditorEntry({ onPreview }: { onPreview: (pageSlug: string) => void }) {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAccount()
      .then((next) => {
        if (!cancelled) setAccount(next);
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Impossible de charger le compte.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <main className="account-screen">
        <p className="editor-status editor-status--error" role="alert">
          {error}
        </p>
      </main>
    );
  }

  if (account === undefined) {
    return (
      <main className="account-screen">
        <p>Chargement du compte…</p>
      </main>
    );
  }

  if (!account) {
    return <AccountScreen onConnected={setAccount} />;
  }

  return (
    <EditorApp
      key={account.freeSiteUsed && !account.site ? "used" : "editor"}
      account={account}
      onPreview={onPreview}
      onAccount={setAccount}
      onLeave={() => {
        void logout().finally(() => setAccount(null));
      }}
    />
  );
}
