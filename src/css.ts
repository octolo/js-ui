const CSS_LENGTH = /^(?:0+(?:\.0+)?|\.0+|(?:\d+(?:\.\d+)?|\.\d+)(?:px|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cm|mm|q|in|pt|pc|%))$/i;

export function isValidCssLength(value: unknown): value is string {
  return typeof value === "string" && CSS_LENGTH.test(value);
}

export function isValidRadius(value: unknown): value is string {
  return isValidCssLength(value);
}

export function validateColor(value: string | undefined, name: string): void {
  if (value !== undefined && value !== "" && !CSS.supports("color", value)) {
    throw new TypeError(`Invalid CSS color for ${name}: ${value}`);
  }
}

export function validateRadius(radius: string | undefined): void {
  if (radius !== undefined && !CSS.supports("border-radius", radius)) {
    throw new TypeError(`Invalid CSS border radius: ${radius}`);
  }
}

export function validateSpacing(value: string, name: "padding" | "margin"): void {
  if (!CSS.supports(name, value)) {
    throw new TypeError(`Layout ${name} must be a valid CSS spacing`);
  }
}
