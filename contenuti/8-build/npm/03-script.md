---
argomento: script
titolo: Gli script di package.json
intro: Definire e lanciare i comandi del progetto con npm run.
---

## Definire gli script in package.json {#scripts}
sintassi: "scripts": { "nome": "comando" }
cosa: Dà un nome breve a un comando della shell. npm aggiunge `node_modules/.bin` al percorso, quindi gli strumenti installati nel progetto si chiamano per nome.
cerca: scripts comandi alias task automazione package.json nome comando node_modules bin
concetto: build.script
livello: base
vedi: npm.run, node.run-script
prova: sintassi

Non serve scrivere `npx` davanti a un programma installato: dentro uno script è già nel percorso.

```json
{
  "scripts": {
    "avvia": "node src/index.js",
    "test": "node --test",
    "formatta": "prettier --write src"
  }
}
```

## Eseguire uno script con npm run {#run}
sintassi: npm run nome
cosa: Lancia lo script chiamato `nome` definito in `package.json`. Senza il nome elenca tutti gli script disponibili.
cerca: run eseguire lanciare script lista elenco missing script if-present avviare
livello: base
vedi: npm.scripts, npm.run-argomenti
prova: sintassi

Con `--if-present` il comando non dà errore se lo script non esiste: comodo nelle automazioni.

```bash
npm run
npm run formatta
npm run lint --if-present
```

## Avviare con npm start {#start}
sintassi: npm start
cosa: Lancia lo script `start`. Se non c’è e nella cartella esiste `server.js`, npm esegue `node server.js`.
cerca: start avviare programma app server run scorciatoia predefinito
concetto: build.esegui
livello: base
vedi: npm.run, npm.vite-dev
prova: sintassi

`start`, `test`, `stop` e `restart` si lanciano senza la parola `run`.

```bash
npm start
```

## Eseguire i test con npm test {#test}
sintassi: npm test
cosa: Lancia lo script `test`. Se uno strumento di test esce con un errore, npm restituisce un codice di uscita diverso da zero, e la CI fallisce.
cerca: test eseguire t tst vitest jest node --test codice uscita ci
concetto: build.esegui-test
livello: base
vedi: npm.run, node.test-base, cargo.test
prova: sintassi

Un `package.json` appena creato con `npm init -y` contiene uno script `test` che fallisce apposta.

```bash
npm test
npm test -- --watch
```

## Eseguire qualcosa prima o dopo con pre e post {#pre-post}
sintassi: "preNOME" · "NOME" · "postNOME"
cosa: Per ogni script npm esegue, se esiste, lo script che si chiama come lui con `pre` davanti e quello con `post` davanti. Se il primo fallisce, il principale non parte.
cerca: pre post prebuild postbuild hook prima dopo script ordine automatico pulizia
livello: medio
vedi: npm.concatena
prova: sintassi

Con `npm run build` partono in ordine `prebuild`, `build` e `postbuild`.

```json
{
  "scripts": {
    "prebuild": "node scripts/pulisci.js",
    "build": "node scripts/costruisci.js",
    "postbuild": "node scripts/copia-risorse.js"
  }
}
```

## Passare argomenti a uno script con -- {#run-argomenti}
sintassi: npm run nome -- argomenti
cosa: I due trattini separano le opzioni di npm da quelle dello script: ciò che li segue arriva al comando così com’è, in fondo alla riga.
cerca: argomenti opzioni parametri doppio trattino passare script flag watch port inoltrare
livello: base
vedi: npm.run, npm.vite-porta-cli
prova: sintassi

Senza `--` npm interpreta le opzioni come sue.

```bash
npm run test -- --watch
npm run avvia -- --porta 8080
```

## Concatenare più comandi in uno script {#concatena}
sintassi: "script": "comando1 && comando2"
cosa: Con `&&` il secondo comando parte solo se il primo riesce. Per richiamare altri script del progetto usa `npm run`.
cerca: concatenare && sequenza più comandi catena lint test build ordine pipeline shell
livello: medio
vedi: npm.pre-post, npm.npm-run-all
prova: sintassi

La sintassi dipende dalla shell: `&&` funziona ovunque, mentre `;` e `$VARIABILE` non vanno nel prompt dei comandi di Windows.

```json
{
  "scripts": {
    "lint": "eslint src",
    "test": "node --test",
    "verifica": "npm run lint && npm run test"
  }
}
```

## Lanciare più script con npm-run-all2 {#npm-run-all}
sintassi: run-s script1 script2 · run-p script1 script2
cosa: Il pacchetto `npm-run-all2` aggiunge `run-s` (in sequenza) e `run-p` (in parallelo) e accetta i caratteri jolly, come `run-p dev:*`.
cerca: npm-run-all run-s run-p parallelo sequenza concurrently più script insieme watch
livello: avanzato
vedi: npm.concatena
prova: sintassi

Si installa con `npm install -D npm-run-all2`. È il modo più semplice, e uguale su tutti i sistemi, per avviare client e server insieme.

```json
{
  "scripts": {
    "dev:client": "vite",
    "dev:server": "node --watch server.js",
    "dev": "run-p dev:client dev:server",
    "verifica": "run-s lint test"
  }
}
```

## Variabili d’ambiente negli script con cross-env {#cross-env}
sintassi: cross-env NOME=valore comando
cosa: Imposta una variabile d’ambiente allo stesso modo su Windows, macOS e Linux. La forma `NOME=valore comando` della shell funziona solo su Unix.
cerca: cross-env NODE_ENV variabile ambiente windows multipiattaforma script production
livello: medio
vedi: node.env-imposta
prova: sintassi

Si installa con `npm install -D cross-env`. Per molte variabili puoi invece leggerle da un file con `node --env-file=.env`.

```json
{
  "scripts": {
    "build": "cross-env NODE_ENV=production node scripts/costruisci.js"
  }
}
```
