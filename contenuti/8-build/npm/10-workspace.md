---
argomento: workspace
titolo: Workspace e monorepo
intro: Gestire più pacchetti nello stesso repository con un solo npm install.
---

## Dichiarare i workspace {#workspaces}
sintassi: "workspaces": ["cartella/*"]
cosa: Nel `package.json` della radice elenchi le cartelle che contengono pacchetti. Un solo `npm install` li installa tutti e collega fra loro quelli locali.
cerca: workspaces monorepo più pacchetti cartelle packages radice collegare locali repository
concetto: build.workspace
livello: medio
vedi: npm.private, npm.workspace-locale, cargo.workspace-toml
prova: sintassi

La radice non si pubblica: segnala `"private": true`. Ogni cartella elencata ha il suo `package.json`.

```json
{
  "name": "rubrica-monorepo",
  "private": true,
  "workspaces": [
    "packages/*"
  ]
}
```

## Lanciare un comando in un solo workspace {#workspace-w}
sintassi: npm run script -w nome-o-cartella
cosa: L’opzione `-w` (`--workspace`) indirizza il comando a un workspace, indicato per nome del pacchetto o per percorso della cartella. Si può ripetere per più workspace.
cerca: workspace -w singolo pacchetto run script nome cartella monorepo selezionare
livello: medio
vedi: npm.workspaces-tutti, npm.workspace-install
prova: sintassi

Il comando si lancia dalla radice del monorepo.

```bash
npm run build -w packages/app
npm run test -w @rubrica/core -w @rubrica/app
```

## Lanciare uno script in tutti i workspace {#workspaces-tutti}
sintassi: npm run script --workspaces [--if-present]
cosa: Con `--workspaces` (`-ws`) lo script parte in ogni workspace, uno dopo l’altro. `--if-present` salta quelli che non lo definiscono invece di fallire.
cerca: workspaces ws tutti ogni pacchetto run script if-present monorepo build test eseguire
livello: medio
vedi: npm.workspace-w
prova: sintassi

Se uno script fallisce, i successivi non partono.

```bash
npm run build --workspaces --if-present
npm test -ws
```

## Aggiungere una dipendenza a un workspace {#workspace-install}
sintassi: npm install pacchetto -w nome-o-cartella
cosa: Installa il pacchetto e lo scrive nel `package.json` del workspace indicato, non in quello della radice. Il codice finisce comunque nella `node_modules` della radice.
cerca: install workspace -w dipendenza aggiungere pacchetto monorepo node_modules radice dev
livello: medio
vedi: npm.workspace-w, npm.install-pacchetto
prova: sintassi

Senza `-w` la dipendenza finisce nella radice, che raramente è ciò che vuoi.

```bash
npm install dayjs -w packages/core
npm install -D vitest -w packages/app
```

## Usare un workspace come dipendenza di un altro {#workspace-locale}
sintassi: "dependencies": { "@ambito/nome": "versione" }
cosa: Per usare un pacchetto locale lo scrivi tra le dipendenze con la sua versione. npm la riconosce e crea un collegamento al posto di scaricarla dal registro.
cerca: workspace dipendenza locale link interno monorepo versione collegamento symlink pacchetto condiviso
livello: avanzato
vedi: npm.workspaces
prova: sintassi

La versione richiesta deve essere soddisfatta da quella del workspace; `npm ls @rubrica/core` mostra il collegamento. Le dipendenze con il prefisso `workspace:` sono di pnpm e Yarn, non di npm.

```json
{
  "name": "@rubrica/app",
  "version": "1.0.0",
  "dependencies": {
    "@rubrica/core": "^1.0.0"
  }
}
```

## Eseguire un programma nel contesto di un workspace {#workspace-exec}
sintassi: npm exec -w nome -- programma
cosa: Lancia un programma installato (o scaricato) con la cartella del workspace come cartella di lavoro. Utile per strumenti come `tsc` o `eslint` che leggono i file di configurazione locali.
cerca: exec workspace -w programma tsc eslint cartella lavoro monorepo npx eseguire
livello: avanzato
vedi: npm.workspace-w, npm.npx-locale
prova: sintassi

Il doppio trattino separa le opzioni di npm da quelle del programma.

```bash
npm exec -w packages/app -- tsc --noEmit
```
