import {
  createDocumentFromTemplate,
  normalizeDocument,
  type PageDocument,
} from "@newsite/document";

const STORAGE_KEY = "newsite-draft";

export type EditorDraft = {
  document: PageDocument;
  siteId: string | null;
  slug: string | null;
};

export function loadDraft(): EditorDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshDraft();
    const parsed = JSON.parse(raw) as Partial<EditorDraft>;
    const document = normalizeDocument(parsed.document);
    if (!document) return freshDraft();
    return {
      document,
      siteId: typeof parsed.siteId === "string" ? parsed.siteId : null,
      slug: typeof parsed.slug === "string" ? parsed.slug : null,
    };
  } catch {
    return freshDraft();
  }
}

export function saveDraft(draft: EditorDraft): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
}

function freshDraft(): EditorDraft {
  return {
    document: createDocumentFromTemplate("portfolio"),
    siteId: null,
    slug: null,
  };
}
