import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";

import { pluginCodeHikeAnnotations } from "./code-annotations";
import { pluginLanguageLabel } from "./code-language-label";
import { codeThemeDark, codeThemeLight } from "./code-themes";
import type { AstroExpressiveCodeOptions } from "astro-expressive-code";

/*
  Expressive Code renders every fenced code block. After changing these
  options, delete .astro/ and node_modules/.astro/: Astro's content cache
  doesn't notice, and cached pages keep linking the old ec.*.css.
*/
export const expressiveCodeOptions: AstroExpressiveCodeOptions = {
  themes: [codeThemeLight, codeThemeDark],
  // The site's theme is a `.dark` class on <html>, set by the theme script.
  themeCssSelector: (theme) => (theme.type === "dark" ? ".dark" : false),
  useDarkModeMediaQuery: false,
  // The palette is already 4.5:1 or better; don't let Expressive Code shift it.
  minSyntaxHighlightingColorContrast: 0,
  // The annotations plugin hands collapsed ranges to the collapsible plugin, so it comes after it.
  plugins: [pluginCollapsibleSections(), pluginCodeHikeAnnotations(), pluginLanguageLabel()],
  // Shell blocks get the plain code frame too, not a terminal window.
  defaultProps: { collapseStyle: "collapsible-start", frame: "code" },
  styleOverrides: {
    // Code sits on the page between two lines (content.css), flush with the text, so nothing pads or fills it.
    // Zeros keep their unit: Expressive Code puts them in calc(), and drops a declaration with a bare 0.
    borderRadius: "0px",
    borderColor: "var(--color-border)",
    codeFontFamily: "var(--font-mono)",
    codeBackground: "transparent",
    codeFontSize: "0.9375rem",
    codeLineHeight: "1.5rem",
    codePaddingBlock: "1rem",
    codePaddingInline: "0px",
    uiFontFamily: "var(--font-mono)",
    uiFontSize: "0.8125rem",
    uiPaddingInline: "0px",
    // The filename sits in a plain row under the opening line.
    frames: {
      shadowColor: "transparent",
      frameBoxShadowCssValue: "none",
      editorBackground: "transparent",
      editorTabBarBackground: "transparent",
      editorActiveTabBackground: "transparent",
      editorActiveTabForeground: "var(--color-muted-foreground)",
      editorActiveTabBorderColor: "transparent",
      editorActiveTabIndicatorTopColor: "transparent",
      editorActiveTabIndicatorBottomColor: "transparent",
      editorTabBarBorderBottomColor: "var(--color-border)",
      editorTabBorderRadius: "0",
      editorTabsMarginInlineStart: "0px",
    },
    // Folded ranges read as a muted summary line.
    collapsibleSections: {
      closedBackgroundColor: "transparent",
      closedBorderColor: "transparent",
      closedTextColor: "var(--color-muted-foreground)",
      openBackgroundColorCollapsible: "transparent",
    },
    // A sky accent bar and a faint sky wash, as Code Hike's marks had.
    textMarkers: {
      markBackground: "rgb(14 165 233 / 0.1)",
      markBorderColor: "rgb(14 165 233)",
      lineMarkerAccentWidth: "2px",
    },
  },
};
