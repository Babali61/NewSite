import type { BlockType } from "@newsite/document";
import { ContactBlock } from "./action/ContactBlock";
import { CtaBlock } from "./action/CtaBlock";
import { FaqBlock } from "./content/FaqBlock";
import { HeadingBlock } from "./content/HeadingBlock";
import { HeroBlock } from "./content/HeroBlock";
import { QuoteBlock } from "./content/QuoteBlock";
import { TextBlock } from "./content/TextBlock";
import { FeaturesBlock } from "./lists/FeaturesBlock";
import { StatsBlock } from "./lists/StatsBlock";
import { StepsBlock } from "./lists/StepsBlock";
import { GalleryBlock } from "./media/GalleryBlock";
import { ImageBlock } from "./media/ImageBlock";
import { ImageTextBlock } from "./media/ImageTextBlock";
import { VideoBlock } from "./media/VideoBlock";
import { LogosBlock } from "./social/LogosBlock";
import { PricingBlock } from "./social/PricingBlock";
import { TestimonialsBlock } from "./social/TestimonialsBlock";
import { DividerBlock } from "./structure/DividerBlock";
import { FooterBlock } from "./structure/FooterBlock";
import { NavBlock } from "./structure/NavBlock";
import { SpacerBlock } from "./structure/SpacerBlock";
import type { BlockDefinition } from "./types";

export type BlockGroup = {
  id: string;
  label: string;
  types: BlockType[];
};

/** Registre des blocs disponibles dans l’éditeur. */
export const blockRegistry: Record<BlockType, BlockDefinition> = {
  nav: {
    type: "nav",
    label: "Navigation",
    schema: [
      { key: "brand", label: "Nom du site", kind: "text" },
      { key: "links", label: "Liens", kind: "list" },
    ],
    component: NavBlock,
  },
  divider: {
    type: "divider",
    label: "Séparateur",
    schema: [{ key: "label", label: "Texte au centre", kind: "text" }],
    component: DividerBlock,
  },
  spacer: {
    type: "spacer",
    label: "Espace",
    schema: [],
    component: SpacerBlock,
  },
  footer: {
    type: "footer",
    label: "Pied de page",
    schema: [{ key: "text", label: "Texte", kind: "text" }],
    component: FooterBlock,
  },
  heading: {
    type: "heading",
    label: "Titre",
    schema: [
      { key: "eyebrow", label: "Surtitre", kind: "text" },
      { key: "title", label: "Titre", kind: "text" },
    ],
    component: HeadingBlock,
  },
  hero: {
    type: "hero",
    label: "Hero",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "subtitle", label: "Sous-titre", kind: "textarea" },
    ],
    component: HeroBlock,
  },
  text: {
    type: "text",
    label: "Texte",
    schema: [{ key: "body", label: "Contenu", kind: "textarea" }],
    component: TextBlock,
  },
  quote: {
    type: "quote",
    label: "Citation",
    schema: [
      { key: "text", label: "Citation", kind: "textarea" },
      { key: "author", label: "Auteur", kind: "text" },
    ],
    component: QuoteBlock,
  },
  faq: {
    type: "faq",
    label: "Questions",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Questions (question :: réponse)", kind: "list" },
    ],
    component: FaqBlock,
  },
  image: {
    type: "image",
    label: "Image",
    schema: [
      { key: "imageUrl", label: "Adresse de l’image", kind: "text" },
      { key: "caption", label: "Légende", kind: "text" },
    ],
    component: ImageBlock,
  },
  imageText: {
    type: "imageText",
    label: "Image et texte",
    schema: [
      { key: "imageUrl", label: "Adresse de l’image", kind: "text" },
      { key: "title", label: "Titre", kind: "text" },
      { key: "body", label: "Texte", kind: "textarea" },
    ],
    component: ImageTextBlock,
  },
  gallery: {
    type: "gallery",
    label: "Galerie",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "images", label: "Adresses des images", kind: "list" },
    ],
    component: GalleryBlock,
  },
  video: {
    type: "video",
    label: "Vidéo",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "url", label: "Lien YouTube ou Vimeo", kind: "text" },
    ],
    component: VideoBlock,
  },
  features: {
    type: "features",
    label: "Liste",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Éléments", kind: "list" },
    ],
    component: FeaturesBlock,
  },
  steps: {
    type: "steps",
    label: "Étapes",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Étapes", kind: "list" },
    ],
    component: StepsBlock,
  },
  stats: {
    type: "stats",
    label: "Chiffres",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Chiffres (valeur :: libellé)", kind: "list" },
    ],
    component: StatsBlock,
  },
  cta: {
    type: "cta",
    label: "Appel à l’action",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "label", label: "Bouton", kind: "text" },
    ],
    component: CtaBlock,
  },
  contact: {
    type: "contact",
    label: "Contact",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "email", label: "E-mail", kind: "text" },
      { key: "phone", label: "Téléphone", kind: "text" },
      { key: "address", label: "Adresse", kind: "text" },
    ],
    component: ContactBlock,
  },
  pricing: {
    type: "pricing",
    label: "Tarifs",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Offres (nom :: prix)", kind: "list" },
      { key: "note", label: "Note", kind: "text" },
    ],
    component: PricingBlock,
  },
  testimonials: {
    type: "testimonials",
    label: "Témoignages",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Témoignages (texte :: nom)", kind: "list" },
    ],
    component: TestimonialsBlock,
  },
  logos: {
    type: "logos",
    label: "Logos",
    schema: [
      { key: "title", label: "Titre", kind: "text" },
      { key: "items", label: "Noms ou adresses", kind: "list" },
    ],
    component: LogosBlock,
  },
};

const blockGroups: BlockGroup[] = [
  { id: "structure", label: "Structure", types: ["nav", "divider", "spacer", "footer"] },
  { id: "text", label: "Textes", types: ["heading", "hero", "text", "quote", "faq"] },
  { id: "media", label: "Médias", types: ["image", "imageText", "gallery", "video"] },
  { id: "lists", label: "Listes", types: ["features", "steps", "stats"] },
  { id: "action", label: "Action", types: ["cta", "contact"] },
  { id: "social", label: "Preuve", types: ["pricing", "testimonials", "logos"] },
];

export function getBlockDefinition(type: string): BlockDefinition | undefined {
  if (type in blockRegistry) return blockRegistry[type as BlockType];
  return undefined;
}

export function listBlockGroups(): BlockGroup[] {
  return blockGroups;
}

export function listBlockTypes(): BlockType[] {
  return blockGroups.flatMap((group) => group.types);
}
