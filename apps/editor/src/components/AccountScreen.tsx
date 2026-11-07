import { useState } from "react";
import type { FormEvent } from "react";
import type { Account } from "../lib/api";
import { login, signup } from "../lib/api";

type AccountScreenProps = {
  onConnected: (account: Account) => void;
};

export function AccountScreen({ onConnected }: AccountScreenProps) {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const account = mode === "signup" ? await signup(email, password) : await login(email, password);
      onConnected(account);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible de continuer.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="account-screen">
      <form className="account-card" onSubmit={(event) => void submit(event)}>
        <p className="editor-brand">NewSite</p>
        <h1>{mode === "signup" ? "Créer un compte" : "Revenir sur mon site"}</h1>
        <p>
          Le compte garde le site, sur cet appareil ou un autre. Un seul site est gratuit. Le supprimer ne
          permet pas d’en créer un nouveau.
        </p>
        <label>
          E-mail
          <input
            type="email"
            autoComplete="email"
            value={email}
            required
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            minLength={8}
            value={password}
            required
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? (
          <p className="editor-status editor-status--error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="is-primary" disabled={pending}>
          {pending ? "Un instant…" : mode === "signup" ? "Créer mon compte" : "Me connecter"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode((current) => (current === "signup" ? "login" : "signup"));
            setError(null);
          }}
        >
          {mode === "signup" ? "J’ai déjà un compte" : "Créer un compte"}
        </button>
      </form>
    </main>
  );
}
