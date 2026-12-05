---
catalogo: electron
titolo: Electron
descrizione: Framework per app desktop con tecnologie web: un processo principale in Node e pagine HTML nelle finestre.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | JavaScript (anche TypeScript); gli esempi usano CommonJS con `require` |
| Architettura | un processo principale (Node), un renderer (Chromium) per finestra, uno script preload |
| Estensione dei file | `.js` (processo principale e preload), `.html` (pagine) |
| Eseguire il progetto | `npx electron .` (con `"main"` nel `package.json`) |
| Pacchetti | npm: `npm install --save-dev electron` |
| Distribuzione | Electron Forge o electron-builder |
| Come leggere gli esempi | il commento in prima riga dice il file: `// main.js`, `// preload.js` |
| Versione collaudata | 45 |

## Fonti

- [Documentazione di Electron](https://www.electronjs.org/docs/latest/)
- [Riferimento delle API](https://www.electronjs.org/docs/latest/api/app)
- [Guida alla sicurezza](https://www.electronjs.org/docs/latest/tutorial/security)
- [Electron Forge](https://www.electronforge.io/)
- [electron-builder](https://www.electron.build/)
