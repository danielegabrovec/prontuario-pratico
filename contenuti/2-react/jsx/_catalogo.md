---
catalogo: jsx
titolo: JSX
descrizione: La sintassi che mescola markup e JavaScript nei componenti: espressioni tra graffe, attributi, condizioni, elenchi, eventi e stile.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipo | estensione di sintassi di JavaScript, non un linguaggio a parte |
| Estensione dei file | `.jsx` (o `.tsx` con TypeScript) |
| Come diventa JavaScript | il compilatore (Vite, esbuild, Babel, tsc) lo trasforma in chiamate `jsx()` |
| Impostazione di tsc | `"jsx": "react-jsx"` in `tsconfig.json` |
| Import di React | non serve più per scrivere JSX (trasformazione automatica) |
| Dove si usa | React e librerie compatibili (Preact, Solid con regole proprie) |
| Versione collaudata | React 19 |

## Fonti

- [Scrivere il markup con JSX](https://react.dev/learn/writing-markup-with-jsx)
- [JSX con le graffe](https://react.dev/learn/javascript-in-jsx-with-curly-braces)
- [Specifica di JSX](https://facebook.github.io/jsx/)
- [Nuova trasformazione JSX](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)
