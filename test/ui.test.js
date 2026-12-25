import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { prefixCss, spliceMarkedCss } from "../scripts/prefix-css.js";

const api = await import("../dist/index.js");

describe("js-ui", () => {
  it("escapes HTML and sanitizes links", () => {
    assert.equal(api.escapeHtml(`a<"b">`), "a&lt;&quot;b&quot;&gt;");
    assert.equal(api.sanitizeHref("javascript:alert(1)"), null);
    assert.equal(api.sanitizeHref("/docs"), "/docs");
    assert.equal(api.sanitizeLinkTarget("_blank"), "_blank");
  });

  it("resolves icon descriptors", () => {
    assert.deepEqual(api.resolveIcon("★"), { className: "", text: "★" });
    assert.deepEqual(
      api.resolveIcon({ class: "material-symbols", text: "edit" }, "host"),
      { className: "host material-symbols", text: "edit" }
    );
    assert.equal(api.iconPreview({ class: "icon-only" }), "");
  });

  it("derives contrast and semantic colors", () => {
    assert.equal(api.contrastColor("#ffffff"), "#000000");
    assert.equal(api.contrastColor("#0969da"), "#ffffff");
    assert.equal(api.createSemanticColors("#ffffff").info, "#0969DA");
    assert.equal(api.createSemanticColors("#111111").info, "#79C0FF");
    assert.throws(() => api.createSemanticColors("red"), /hexadecimal color/);
    assert.equal(api.isUiTheme("octolo"), true);
    assert.equal(api.isUiTheme("octolo-primary"), true);
    assert.equal(api.isUiTheme("frost"), false);
    assert.deepEqual([...api.uiThemes], [
      "none",
      "default",
      "glass",
      "octolo",
      "octolo-primary",
      "octolo-secondary"
    ]);
    assert.equal(api.isValidRadius("0.25rem"), true);
    assert.equal(api.isValidRadius("12"), false);
    assert.deepEqual(api.pixelColor([9, 105, 218, 255]), [9, 105, 218]);
  });

  it("prefixes shared CSS and splices marked product copies", () => {
    const prefixed = prefixCss(".jsu-row { --jsu-radius: 0.25rem; }", "jso");
    assert.equal(prefixed, ".jso-row { --jso-radius: 0.25rem; }");
    const spliced = spliceMarkedCss(
      "before\n/* js-ui:layout:start */\nold\n/* js-ui:layout:end */\nafter",
      "js-ui:layout",
      ".jso-row { display: flex; }"
    );
    assert.match(spliced, /\.jso-row \{ display: flex; \}/);
    const indented = spliceMarkedCss(
      "/* js-ui:glass-tokens:start */\nold\n/* js-ui:glass-tokens:end */",
      "js-ui:glass-tokens",
      "  --jso-radius: 0.75rem;"
    );
    assert.match(indented, /\n  --jso-radius: 0.75rem;\n/);
    assert.equal(spliced.includes("old"), false);
  });
});
