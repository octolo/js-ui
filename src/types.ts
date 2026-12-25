export const uiThemes = [
  "none",
  "default",
  "glass",
  "octolo",
  "octolo-primary",
  "octolo-secondary"
] as const;
export type UiTheme = (typeof uiThemes)[number];

export function isUiTheme(value: unknown): value is UiTheme {
  return typeof value === "string" && (uiThemes as readonly string[]).includes(value);
}
export type UiSize = "small" | "normal" | "large";
export type UiColorScheme = "auto" | "light" | "dark";
export type LayoutBorder = "top" | "right" | "bottom" | "left" | "all";
export type RGB = [number, number, number];

/** Icon descriptor shared by form controls and overlay rows. */
export interface UiIcon {
  class?: string;
  text?: string;
}

export interface SemanticColors {
  success: string;
  danger: string;
  warning: string;
  info: string;
}

export interface LayoutOptions {
  padding?: string;
  margin?: string;
  border?: LayoutBorder;
  className?: string;
  grow?: boolean;
  scroll?: boolean;
  /** Host class prefix. Overlay uses `jso`; the default is `jsu`. */
  prefix?: string;
}

export interface RowOptions extends LayoutOptions {
  columns?: number;
}

export interface LayoutElement extends HTMLDivElement {
  destroy(): void;
}

export interface AppearanceOptions {
  theme?: UiTheme;
  size?: UiSize;
  colorScheme?: UiColorScheme;
  radius?: string;
  borderWidth?: string;
  padding?: string;
  margin?: string;
  prefix?: string;
}
