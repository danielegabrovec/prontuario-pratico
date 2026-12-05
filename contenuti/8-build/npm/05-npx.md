---
argomento: npx
titolo: npx e npm create
intro: Eseguire un programma di un pacchetto senza installarlo e creare progetti con i generatori.
---

## Eseguire un pacchetto senza installarlo {#npx}
sintassi: npx pacchetto [argomenti]
cosa: Scarica il pacchetto in una cache temporanea, esegue il suo comando e non tocca `package.json`. Se il programma è già in `node_modules/.bin`, usa quello.
cerca: npx esegui senza installare temporaneo cache cli una tantum dlx bunx
concetto: build.esegui-strumento
livello: base
vedi: npm.npx-yes, npm.install-globale, npm.pnpm-dlx
prova: sintassi

Ideale per strumenti che usi una volta sola, come un server di file statici.

```bash
npx serve dist
```

## Saltare la domanda di conferma con --yes {#npx-yes}
sintassi: npx --yes pacchetto
cosa: Quando il pacchetto non è installato, npx chiede se scaricarlo. Con `--yes` (o `-y`) risponde sì da solo: serve negli script e nella CI, dove nessuno può rispondere.
cerca: yes -y conferma prompt automatico ci script non interattivo scaricare pacchetto
livello: medio
vedi: npm.npx
prova: sintassi

Esegui con `--yes` solo pacchetti di cui ti fidi: il codice scaricato viene lanciato subito.

```bash
npx --yes serve dist
```

## Eseguire una versione precisa di un pacchetto {#npx-versione}
sintassi: npx pacchetto@versione
cosa: Dopo la chiocciola indichi versione, intervallo o etichetta: npx scarica proprio quella e la esegue. Utile per provare una versione nuova o riprodurre un problema.
cerca: versione specifica chiocciola latest tag provare vecchia versione npx pacchetto@
livello: medio
vedi: npm.npx, npm.install-versione
prova: sintassi

Con `@latest` eviti di usare una copia vecchia rimasta nella cache.

```bash
npx prettier@3 --check .
npx create-vite@latest --version
```

## Creare un progetto con npm create {#npm-create}
sintassi: npm create nome[@versione] [cartella] [-- opzioni]
cosa: `npm create nome` esegue il generatore `create-nome` e gli passa le risposte. Così nascono i progetti di Vite, Next.js, Astro e molti altri.
cerca: create init generatore scaffold nuovo progetto starter create-next-app template npm init
concetto: build.crea-progetto
livello: base
vedi: npm.vite-crea, npm.init-veloce, next.crea-progetto
prova: sintassi

`npm create next-app` e `npx create-next-app` sono lo stesso comando.

```bash
npm create next-app@latest negozio
```

## Eseguire un programma installato nel progetto {#npx-locale}
sintassi: npx programma · npm exec -- programma
cosa: Se il pacchetto è tra le dipendenze del progetto, npx usa la copia di `node_modules/.bin`, nella versione scelta dal lock. `npm exec` fa la stessa cosa.
cerca: npx locale node_modules bin exec tsc eslint programma installato progetto versione lock
livello: base
vedi: npm.npx, npm.scripts
prova: sintassi

Dopo `exec` il doppio trattino separa le opzioni di npm da quelle del programma.

```bash
npx tsc --version
npm exec -- tsc --version
```
