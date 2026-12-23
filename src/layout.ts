import type { LayoutElement, LayoutOptions, RowOptions } from "./types.ts";

const cleanups = new WeakMap<Element, (() => void)[]>();

function hostPrefix(options: LayoutOptions): string {
  const prefix = options.prefix ?? "jsu";
  if (!/^[a-z][a-z0-9]*$/.test(prefix)) {
    throw new TypeError("Layout prefix must be a lowercase identifier");
  }
  return prefix;
}

function columnsDatasetKey(prefix: string): string {
  return `${prefix}Columns`;
}

function borderDatasetKey(prefix: string): string {
  return `${prefix}Border`;
}

export function addLayoutCleanup(element: HTMLElement, cleanup: () => void): void {
  const callbacks = cleanups.get(element);
  if (!callbacks) throw new TypeError("Expected a managed layout element");
  callbacks.push(cleanup);
}

export function destroyContent(element: Element): void {
  const callbacks = cleanups.get(element);
  if (!callbacks) return;
  cleanups.delete(element);
  const errors: unknown[] = [];
  for (const cleanup of callbacks.reverse()) {
    try { cleanup(); } catch (error) { errors.push(error); }
  }
  for (const child of [...element.children]) {
    try { destroyContent(child); } catch (error) { errors.push(error); }
  }
  element.remove();
  if (errors.length) throw new AggregateError(errors, "Content cleanup failed");
}

export function applyLayoutSpacing(
  element: HTMLElement,
  options: LayoutOptions
): void {
  const prefix = hostPrefix(options);
  for (const name of ["padding", "margin"] as const) {
    const value = options[name];
    if (value === undefined) continue;
    if (typeof value !== "string") {
      throw new TypeError(`Layout ${name} must be a CSS spacing string`);
    }
    element.style[name] = value;
    if (!element.style[name]) {
      throw new TypeError(`Layout ${name} must be a valid CSS spacing`);
    }
  }
  if (options.border === undefined) return;
  if (!["top", "right", "bottom", "left", "all"].includes(options.border)) {
    throw new TypeError("Layout border must be an edge or all");
  }
  element.dataset[borderDatasetKey(prefix)] = options.border;
}

export function createLayoutElement(
  className: string,
  children: readonly Node[],
  options: LayoutOptions,
  columns?: number,
  doc = document
): LayoutElement {
  for (const value of [options.grow, options.scroll]) {
    if (value !== undefined && typeof value !== "boolean") {
      throw new TypeError("Layout grow and scroll must be booleans");
    }
  }
  const prefix = hostPrefix(options);
  const element = Object.assign(doc.createElement("div"), {
    destroy() { destroyContent(element); }
  });
  applyLayoutSpacing(element, options);
  cleanups.set(element, []);
  element.className = [
    className,
    options.className,
    options.grow ? `${prefix}-grow` : "",
    options.scroll ? `${prefix}-scroll` : ""
  ].filter(Boolean).join(" ");
  if (columns !== undefined) {
    if (!Number.isSafeInteger(columns) || columns < 1) {
      throw new TypeError("columns must be a positive safe integer");
    }
    element.dataset[columnsDatasetKey(prefix)] = String(columns);
    element.style.setProperty(`--${prefix}-columns`, String(columns));
  }
  for (const child of children) element.appendChild(child);
  return element;
}

export function createRow(
  children: readonly Node[] = [],
  options: RowOptions = {}
): LayoutElement {
  const prefix = hostPrefix(options);
  return createLayoutElement(`${prefix}-row`, children, options, options.columns);
}

export function createBlock(
  children: readonly Node[] = [],
  options: LayoutOptions = {}
): LayoutElement {
  const prefix = hostPrefix(options);
  return createLayoutElement(`${prefix}-block`, children, options);
}
