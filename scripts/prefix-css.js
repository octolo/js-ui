import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function prefixCss(css, prefix) {
  if (!/^[a-z][a-z0-9]*$/.test(prefix)) {
    throw new TypeError("CSS prefix must be a lowercase identifier");
  }
  return prefix === "jsu" ? css : css.replaceAll("jsu", prefix);
}

export async function readPrefixedCss(file, prefix) {
  const css = await readFile(resolve(root, file), "utf8");
  return prefixCss(css, prefix);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function spliceMarkedCss(source, marker, css) {
  const start = `/* ${marker}:start */`;
  const end = `/* ${marker}:end */`;
  const pattern = new RegExp(`${escapeRegExp(start)}[\\s\\S]*?${escapeRegExp(end)}`);
  if (!pattern.test(source)) {
    throw new Error(`Missing CSS marker ${marker}`);
  }
  return source.replace(pattern, `${start}\n${css.replace(/^\n+|\n+$/g, "")}\n${end}`);
}
