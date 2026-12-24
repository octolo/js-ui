import type { RGB, SemanticColors } from "./types.ts";

export function parseHexColor(value: string): RGB {
  const hex = value.trim().replace(/^#/, "");
  const normalized = hex.length === 3
    ? [...hex].map((character) => character + character).join("")
    : hex;
  if (!/^[0-9a-f]{6}$/i.test(normalized)) {
    throw new TypeError("themeColor must be a three- or six-digit hexadecimal color");
  }
  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16)
  ];
}

export function readHexColor(value: string): RGB | undefined {
  if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(value)) return undefined;
  try {
    return parseHexColor(value);
  } catch {
    return undefined;
  }
}

export function relativeLuminance([red, green, blue]: RGB): number {
  const channel = (value: number) => {
    const normalized = value / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

export function contrastColor(color: string): string {
  try {
    return relativeLuminance(parseHexColor(color)) > 0.179 ? "#000000" : "#ffffff";
  } catch {
    return "#000000";
  }
}

export function contrastRatio(first: RGB, second: RGB): number {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function mixColor(color: RGB, target: RGB, weight: number): RGB {
  return [
    Math.round(color[0] * weight + target[0] * (1 - weight)),
    Math.round(color[1] * weight + target[1] * (1 - weight)),
    Math.round(color[2] * weight + target[2] * (1 - weight))
  ];
}

export function toHex(color: RGB): string {
  return `#${color.map((component) => component.toString(16).padStart(2, "0")).join("")}`;
}

export function pixelColor(pixel: ArrayLike<number>): RGB {
  const red = pixel[0];
  const green = pixel[1];
  const blue = pixel[2];
  if (red === undefined || green === undefined || blue === undefined) {
    throw new Error("Unable to read color pixel");
  }
  return [red, green, blue];
}

function canvasContext(): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to calculate colors");
  return context;
}

export function sampleResolvedColor(
  color: string,
  background = "#ffffff"
): RGB {
  const context = canvasContext();
  context.fillStyle = background;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return pixelColor(context.getImageData(0, 0, 1, 1).data);
}

function sampleResolvedChannels(color: string): RGB {
  const context = canvasContext();
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return pixelColor(context.getImageData(0, 0, 1, 1).data);
}

export function sampleCssColor(
  color: string,
  host: HTMLElement = document.body
): RGB {
  const sample = host.ownerDocument.createElement("span");
  sample.style.color = color;
  host.append(sample);
  const resolved = getComputedStyle(sample).color;
  sample.remove();
  return sampleResolvedChannels(resolved);
}

export function sampleCssBackground(
  color: string,
  host: HTMLElement,
  backdrop = "#ffffff"
): RGB {
  const sample = host.ownerDocument.createElement("span");
  sample.style.backgroundColor = color;
  host.append(sample);
  const resolved = getComputedStyle(sample).backgroundColor;
  sample.remove();
  return sampleResolvedColor(resolved, backdrop);
}

export function sampleAncestorBackground(
  color: string,
  host: HTMLElement,
  backdrop = "#ffffff"
): RGB {
  const context = canvasContext();
  context.fillStyle = backdrop;
  context.fillRect(0, 0, 1, 1);
  const ancestors: HTMLElement[] = [];
  for (let element: HTMLElement | null = host; element; element = element.parentElement) {
    ancestors.push(element);
  }
  for (const element of ancestors.reverse()) {
    context.fillStyle = getComputedStyle(element).backgroundColor;
    context.fillRect(0, 0, 1, 1);
  }
  const sample = host.ownerDocument.createElement("span");
  sample.style.color = color;
  host.append(sample);
  context.fillStyle = getComputedStyle(sample).color;
  sample.remove();
  context.fillRect(0, 0, 1, 1);
  return pixelColor(context.getImageData(0, 0, 1, 1).data);
}

export function contrastingColor(color: RGB, background: RGB, minimum = 4.5): string {
  const black: RGB = [0, 0, 0];
  const white: RGB = [255, 255, 255];
  const target = contrastRatio(black, background) >= contrastRatio(white, background) ? black : white;
  for (let step = 0; step <= 255; step++) {
    const adjusted = mixColor(color, target, 1 - step / 255);
    if (contrastRatio(adjusted, background) >= minimum) return toHex(adjusted);
  }
  throw new Error("Unable to generate a contrasting color");
}

export function createSemanticColors(themeColor: string): SemanticColors {
  const dark = relativeLuminance(parseHexColor(themeColor)) < 0.35;
  return dark
    ? {
        success: "#56D364",
        danger: "#FF7B72",
        warning: "#E3B341",
        info: "#79C0FF"
      }
    : {
        success: "#1A7F37",
        danger: "#CF222E",
        warning: "#9A6700",
        info: "#0969DA"
      };
}

export function generatedPaletteBackground(
  base: RGB,
  secondary: RGB | undefined,
  dark: boolean
): string {
  if (secondary && relativeLuminance(secondary) > 0.7) {
    return toHex(mixColor(secondary, base, dark ? 0.82 : 0.88));
  }
  return toHex(mixColor(
    base, dark ? [0, 0, 0] : [255, 255, 255], dark ? 0.18 : 0.12
  ));
}
