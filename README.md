# @octolo/js-ui

Fondation visuelle partagée par `@octolo/js-overlay` et
`@octolo/js-dynamic-form`.

Elle porte ce qui est commun aux deux produits :

- thème, taille, schéma de couleurs, radius, bordure
- calcul et déduction de couleurs
- icônes `{ class, text }`
- `Row` / `Block` / `columns`
- échappement HTML et filtre d’URL

Elle ne connaît ni champ de formulaire, ni menu, ni dialog.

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

Le préfixe CSS par défaut est `jsu`. Un hôte peut passer `prefix: "jso"`
pour conserver ses classes existantes.

`js-overlay` et `js-dynamic-form` dépendent de cette lib. `js-ui` ne dépend
d’aucun des deux.

## Commandes

```bash
npm install
npm test
npm run test:browser
npm run typecheck
npm run build
npm run audit
```
