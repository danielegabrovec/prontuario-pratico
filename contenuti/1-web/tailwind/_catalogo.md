---
catalogo: tailwind
titolo: Tailwind CSS
descrizione: Il framework di classi utility: stili scritti direttamente nel markup, compilati in un CSS minimo.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipo | framework CSS utility-first (classi piccole che si combinano nell’HTML) |
| Versione collaudata | Tailwind CSS 4 |
| Installazione | `npm install tailwindcss @tailwindcss/vite` (oppure `@tailwindcss/cli`) |
| Punto d’ingresso | un file CSS con `@import "tailwindcss";` |
| Configurazione | nel CSS, con `@theme`, `@utility` e `@custom-variant`; `tailwind.config.js` non serve |
| Sorgenti | le classi si cercano da sole nei file del progetto; `@source` aggiunge cartelle |
| Compilare con la CLI | `npx @tailwindcss/cli -i ingresso.css -o uscita.css` |

## Fonti

- [Documentazione di Tailwind CSS](https://tailwindcss.com/docs)
- [Installazione](https://tailwindcss.com/docs/installation)
- [Guida all’aggiornamento dalla v3 alla v4](https://tailwindcss.com/docs/upgrade-guide)
- [Tema e variabili](https://tailwindcss.com/docs/theme)
