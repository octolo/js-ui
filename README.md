# @octolo/js-ui

Shared visual foundation for `@octolo/js-overlay` and
`@octolo/js-dynamic-form`.

It owns what both products have in common:

- theme, size, color scheme, radius, and border
- color calculation and inference
- icons as `{ class, text }`
- `Row` / `Block` / `columns`
- HTML escaping and URL filtering

It does not know about form fields, menus, or dialogs.

```js
import {
  createBlock,
  createRow,
  resolveIcon
} from "@octolo/js-ui";
import "@octolo/js-ui/style.css";

const header = createRow([title, actions], { border: "bottom" });
const body = createBlock([description, form]);
```

The default CSS prefix is `jsu`. A host can pass `prefix: "jso"` to keep
existing class names.

`js-overlay` and `js-dynamic-form` depend on this library. `js-ui` depends
on neither.

## Commands

```bash
npm install
npm test
npm run test:browser
npm run typecheck
npm run build
npm run audit
```
