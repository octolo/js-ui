import { validateColor, validateRadius } from "./css.ts";
import type { AppearanceOptions } from "./types.ts";

function hostPrefix(options: AppearanceOptions): string {
  const prefix = options.prefix ?? "jsu";
  if (!/^[a-z][a-z0-9]*$/.test(prefix)) {
    throw new TypeError("Appearance prefix must be a lowercase identifier");
  }
  return prefix;
}

/** Paint shared appearance tokens onto a host element. */
export function applyAppearance(
  element: HTMLElement,
  options: AppearanceOptions
): void {
  const prefix = hostPrefix(options);
  if (options.theme) element.dataset[`${prefix}Theme`] = options.theme;
  if (options.size) element.dataset[`${prefix}Size`] = options.size;
  if (options.colorScheme) element.dataset[`${prefix}ColorScheme`] = options.colorScheme;
  if (options.radius !== undefined) {
    validateRadius(options.radius);
    element.style.setProperty(`--${prefix}-custom-radius`, options.radius);
  }
  if (options.borderWidth !== undefined) {
    if (typeof options.borderWidth !== "string" || options.borderWidth === "") {
      throw new TypeError("Appearance borderWidth must be a CSS length");
    }
    element.style.setProperty(`--${prefix}-custom-border-width`, options.borderWidth);
  }
  for (const name of ["padding", "margin"] as const) {
    const value = options[name];
    if (value === undefined) continue;
    if (!CSS.supports(name, value)) {
      throw new TypeError(`Invalid CSS ${name}: ${value}`);
    }
    element.style[name] = value;
  }
}

export function applySpacing(
  element: HTMLElement,
  options: { padding?: string; margin?: string }
): void {
  for (const name of ["padding", "margin"] as const) {
    const value = options[name];
    if (value === undefined) continue;
    if (!CSS.supports(name, value)) {
      throw new TypeError(`Invalid CSS ${name}: ${value}`);
    }
    element.style[name] = value;
  }
}

export function applySurfaceColors(
  element: HTMLElement,
  colors: { background?: string; color?: string },
  prefix = "jsu"
): void {
  validateColor(colors.background, "background");
  validateColor(colors.color, "color");
  if (colors.background) element.style.setProperty(`--${prefix}-custom-bg`, colors.background);
  else element.style.removeProperty(`--${prefix}-custom-bg`);
  if (colors.color) element.style.setProperty(`--${prefix}-custom-color`, colors.color);
  else element.style.removeProperty(`--${prefix}-custom-color`);
}
