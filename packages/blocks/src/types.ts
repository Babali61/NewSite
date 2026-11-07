import type { BlockType } from "@newsite/document";
import type { ComponentType } from "react";

export type BlockPropField = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "list";
};

export type BlockPropSchema = BlockPropField[];

export type BlockComponentProps = {
  props: Record<string, unknown>;
  editing?: boolean;
  active?: boolean;
  onChangeProp?: (key: string, value: unknown) => void;
  onEditStart?: () => void;
  pages?: { name: string; slug: string }[];
  hrefFor?: (slug: string) => string;
  onSubmitContact?: (message: { name: string; email: string; body: string }) => Promise<{ emailed: boolean }>;
};

export type BlockDefinition = {
  type: BlockType;
  label: string;
  schema: BlockPropSchema;
  component: ComponentType<BlockComponentProps>;
};
