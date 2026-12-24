import { existsSync, symlinkSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { resolve } from "node:path";

// Firefox fails to load XPCOM when launched from the home directory on macOS.
export function useDarwinPlaywrightBrowsersPath(ci = Boolean(process.env.CI)) {
  if (process.platform !== "darwin" || ci || process.env.PLAYWRIGHT_BROWSERS_PATH) {
    return;
  }
  const cache = resolve(homedir(), "Library/Caches/ms-playwright");
  const launchPath = resolve(tmpdir(), "ms-playwright");
  if (!existsSync(cache)) return;
  if (!existsSync(launchPath)) symlinkSync(cache, launchPath);
  process.env.PLAYWRIGHT_BROWSERS_PATH = launchPath;
}
