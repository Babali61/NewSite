import type { DocumentTheme } from "@newsite/document";
import { defaultThemeTokens, type ThemeTokens } from "@newsite/theme";

export function themeTokensFromDocument(theme: DocumentTheme): ThemeTokens {
  return {
    ...defaultThemeTokens,
    colorPrimary: theme.colorPrimary,
    colorText: theme.colorText,
    colorBg: theme.colorBg,
  };
}
