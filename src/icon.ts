import type { UiIcon } from "./types.ts";

/** Normalize `icon` string | { class, text } for rendering. */
export function resolveIcon(
  icon: string | UiIcon | undefined,
  globalClass?: string
): { className: string; text: string } | null {
  if (icon == null || icon === "") return null;
  if (typeof icon === "string") {
    return { className: globalClass ?? "", text: icon };
  }
  const text = icon.text ?? "";
  const className = [globalClass, icon.class].filter(Boolean).join(" ");
  if (!text && !icon.class) return null;
  return { className, text };
}

export function iconPreview(icon: string | UiIcon | undefined): string {
  if (icon == null || icon === "") return "";
  if (typeof icon === "string") return icon;
  return icon.text ?? "";
}

export function createIcon(
  icon: string | UiIcon | undefined,
  options: {
    className?: string;
    iconClass?: string;
    prefix?: string;
    doc?: Document;
  } = {}
): HTMLElement | null {
  const resolved = resolveIcon(icon, options.iconClass);
  if (!resolved) return null;
  const doc = options.doc ?? document;
  const element = doc.createElement("span");
  const prefix = options.prefix ?? "jsu";
  element.className = [`${prefix}-icon`, options.className, resolved.className]
    .filter(Boolean)
    .join(" ");
  element.setAttribute("aria-hidden", "true");
  element.textContent = resolved.text;
  return element;
}
