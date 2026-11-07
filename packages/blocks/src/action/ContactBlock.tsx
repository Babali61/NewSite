import { useState } from "react";
import type { FormEvent } from "react";
import { EditableText } from "../editable/EditableText";
import type { BlockComponentProps } from "../types";

export function ContactBlock({
  props,
  editing,
  onChangeProp,
  onEditStart,
  onSubmitContact,
}: BlockComponentProps) {
  const title = String(props.title ?? "");
  const email = String(props.email ?? "");
  const phone = String(props.phone ?? "");
  const address = String(props.address ?? "");

  return (
    <section className="ns-block ns-block--contact">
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
      <ul>
        <li>
          <EditableText
            value={email}
            editing={editing}
            placeholder="E-mail"
            onEditStart={onEditStart}
            onChange={(next) => onChangeProp?.("email", next)}
          />
        </li>
        <li>
          <EditableText
            value={phone}
            editing={editing}
            placeholder="Téléphone"
            onEditStart={onEditStart}
            onChange={(next) => onChangeProp?.("phone", next)}
          />
        </li>
        <li>
          <EditableText
            value={address}
            editing={editing}
            placeholder="Adresse"
            onEditStart={onEditStart}
            onChange={(next) => onChangeProp?.("address", next)}
          />
        </li>
      </ul>
      {onSubmitContact && !editing ? <ContactForm onSubmit={onSubmitContact} /> : null}
    </section>
  );
}

function ContactForm({
  onSubmit,
}: {
  onSubmit: (message: { name: string; email: string; body: string }) => Promise<{ emailed: boolean }>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [emailed, setEmailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      const result = await onSubmit({ name, email, body });
      setEmailed(result.emailed);
      setStatus("sent");
      setName("");
      setEmail("");
      setBody("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="ns-contact-form__status" role="status">
        Message envoyé.
        {emailed ? " Une copie part aussi par e-mail." : " Il est dans l’espace de l’auteur."}
      </p>
    );
  }

  return (
    <form className="ns-contact-form" onSubmit={(event) => void submit(event)}>
      <label>
        Nom
        <input value={name} required maxLength={80} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        E-mail
        <input type="email" value={email} required onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        Message
        <textarea value={body} required rows={4} maxLength={4000} onChange={(event) => setBody(event.target.value)} />
      </label>
      {status === "error" ? (
        <p className="ns-contact-form__status" role="alert">
          Le message n’est pas parti. Réessaie dans un instant.
        </p>
      ) : null}
      <button type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
