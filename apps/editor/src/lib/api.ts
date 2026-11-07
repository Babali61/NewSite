import type { PageDocument } from "@newsite/document";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const TOKEN_KEY = "newsite-token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export type SiteResponse = {
  id: string;
  slug: string;
  published: boolean;
  expiresAt: string | null;
  document?: PageDocument;
};

export type AccountSite = SiteResponse & { document: PageDocument };

export type Account = {
  id: string;
  email: string;
  freeSiteUsed: boolean;
  site: AccountSite | null;
};

export type ShowDuration = "24h" | "3d" | "7d";

export type InboxMessage = {
  id: string;
  name: string;
  email: string;
  body: string;
  createdAt: string;
  mailed: boolean;
};

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export async function signup(email: string, password: string): Promise<Account> {
  const payload = await request<{ token: string; user: Account }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(payload.token);
  return payload.user;
}

export async function login(email: string, password: string): Promise<Account> {
  const payload = await request<{ token: string; user: Account }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(payload.token);
  return payload.user;
}

export async function logout(): Promise<void> {
  try {
    await request<undefined>("/auth/logout", { method: "POST" });
  } catch {
    // Le jeton local suffit à quitter l’éditeur.
  }
  clearToken();
}

export async function fetchAccount(): Promise<Account | null> {
  if (!getToken()) return null;
  try {
    const payload = await request<{ user: Account }>("/auth/me");
    return payload.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearToken();
      return null;
    }
    throw error;
  }
}

export async function createSite(document: PageDocument): Promise<SiteResponse> {
  return request<SiteResponse>("/sites", {
    method: "POST",
    body: JSON.stringify(document),
  });
}

export async function updateSite(id: string, document: PageDocument): Promise<SiteResponse> {
  return request<SiteResponse>(`/sites/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(document),
  });
}

export async function publishSite(id: string): Promise<SiteResponse> {
  return request<SiteResponse>(`/sites/${encodeURIComponent(id)}/publish`, {
    method: "POST",
  });
}

export async function showSite(id: string, duration: ShowDuration): Promise<SiteResponse> {
  return request<SiteResponse>(`/sites/${encodeURIComponent(id)}/show`, {
    method: "POST",
    body: JSON.stringify({ duration }),
  });
}

export async function deleteSite(id: string): Promise<Account> {
  const payload = await request<{ user: Account }>(`/sites/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return payload.user;
}

export async function fetchMessages(siteId: string): Promise<InboxMessage[]> {
  const payload = await request<{ messages: InboxMessage[] }>(`/sites/${encodeURIComponent(siteId)}/messages`);
  return payload.messages;
}

export async function uploadImage(file: File): Promise<string> {
  const data = await fileToBase64(file);
  const payload = await request<{ url: string }>("/uploads", {
    method: "POST",
    body: JSON.stringify({ name: file.name, data }),
  });
  return payload.url;
}

export async function sendPublicMessage(
  slug: string,
  message: { name: string; email: string; body: string },
): Promise<{ emailed: boolean }> {
  return request<{ emailed: boolean }>(`/public/${encodeURIComponent(slug)}/messages`, {
    method: "POST",
    body: JSON.stringify(message),
  });
}

export async function fetchPublicSite(slug: string): Promise<unknown> {
  const payload = await request<{ document: unknown }>(`/public/${encodeURIComponent(slug)}`);
  return payload.document;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  const token = getToken();
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("L’API ne répond pas. Lance npm run dev:api.", 0);
  }

  if (response.status === 204) return undefined as T;

  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    const fallback = response.status === 404 ? "Page introuvable." : "L’action a échoué.";
    throw new ApiError(payload?.error || fallback, response.status);
  }

  return payload as T;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new ApiError("Impossible de lire l’image.", 0));
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.readAsDataURL(file);
  });
}
