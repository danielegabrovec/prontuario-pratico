---
argomento: progetto
titolo: Il progetto e package.json
intro: Creare un progetto e conoscere i campi principali di package.json.
---

## Creare package.json con le domande {#init-domande}
sintassi: npm init
cosa: Crea `package.json` facendoti qualche domanda: nome, versione, descrizione, file di ingresso, licenza. Invio accetta il valore proposto tra parentesi.
cerca: nuovo progetto inizializzare wizard interattivo package.json creare node
livello: base
vedi: npm.init-veloce
prova: sintassi

Il nome proposto è quello della cartella, in minuscolo e senza spazi.

```bash
mkdir rubrica-cli
cd rubrica-cli
npm init
```

## Creare package.json senza domande {#init-veloce}
sintassi: npm init -y
cosa: Crea subito un `package.json` con i valori predefiniti. È il modo più rapido per partire da una cartella vuota.
cerca: init yes default veloce nuovo progetto inizializzare package.json automatico
concetto: build.crea-progetto
livello: base
vedi: npm.init-domande, npm.vite-crea, cargo.new
prova: sintassi

Poi modifichi a mano nome, descrizione e script.

```bash
mkdir rubrica-cli
cd rubrica-cli
npm init -y
```

## Un package.json minimo {#package-minimo}
sintassi: package.json
cosa: Il file che descrive il progetto: nome, versione, tipo di moduli e script. Bastano pochi campi per un’app che non verrà pubblicata.
cerca: package.json esempio minimo struttura campi scripts configurazione progetto
concetto: build.configurazione
livello: base
vedi: npm.scripts, npm.private
prova: sintassi

I campi `name` e `version` sono obbligatori solo se pubblichi il pacchetto.

```json
{
  "name": "rubrica-cli",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/index.js"
  }
}
```

## Dare nome e versione al pacchetto {#name-version}
sintassi: "name": "nome", "version": "x.y.z"
cosa: `name` identifica il pacchetto (minuscolo, senza spazi); `version` segue semver. Insieme formano l’identità del pacchetto nel registro.
cerca: name version nome pacchetto semver identificatore minuscole spazi lunghezza
livello: base
vedi: npm.version, npm.scope
prova: sintassi

Il nome non può superare 214 caratteri e non può cominciare con un punto o con un trattino basso.

```json
{
  "name": "rubrica-contatti",
  "version": "0.3.0"
}
```

## Usare i moduli ES con type module {#type-module}
sintassi: "type": "module"
cosa: Fa trattare i file `.js` del pacchetto come moduli ES: puoi usare `import` ed `export`. Senza il campo i file `.js` sono CommonJS.
cerca: type module commonjs esm import export mjs cjs require errore
livello: base
vedi: node.package-type, node.esm-o-cjs
prova: sintassi

L’errore «Cannot use import statement outside a module» nasce quasi sempre dall’assenza di questo campo.

```json
{
  "name": "rubrica-cli",
  "type": "module"
}
```

## Indicare il file principale con main {#main}
sintassi: "main": "percorso/file.js"
cosa: Dice quale file si carica quando qualcuno importa il pacchetto o lancia `node .` nella cartella. Il percorso è relativo alla cartella del progetto.
cerca: main entry point ingresso file principale require import node punto
livello: base
vedi: npm.exports
prova: sintassi

Se manca, Node cerca `index.js` nella cartella del pacchetto.

```json
{
  "name": "rubrica-contatti",
  "main": "src/index.js"
}
```

## Limitare ciò che si importa con exports {#exports}
sintassi: "exports": { ".": "./file.js", "./sotto": "./altro.js" }
cosa: Elenca i soli percorsi che chi usa il pacchetto può importare, anche con condizioni `import` e `require`. Quello che non è elencato resta privato.
cerca: exports mappa entry point subpath conditional import require pacchetto privato incapsulamento
livello: medio
vedi: npm.main
prova: sintassi

Con `exports` un import come `contatti/src/interno.js` fallisce con ERR_PACKAGE_PATH_NOT_EXPORTED.

```json
{
  "name": "rubrica-contatti",
  "type": "module",
  "exports": {
    ".": "./src/index.js",
    "./formato": "./src/formato.js"
  }
}
```

## Richiedere una versione di Node con engines {#engines}
sintassi: "engines": { "node": ">=24" }
cosa: Dichiara con quali versioni di Node e npm il progetto funziona. Se la versione in uso non lo soddisfa, npm stampa un avviso.
cerca: engines node versione minima requisito compatibilità npm engine-strict avviso
livello: medio
vedi: npm.versione-npm
prova: sintassi

L’avviso diventa un errore solo con `engine-strict=true` nel file `.npmrc`.

```json
{
  "name": "rubrica-cli",
  "engines": {
    "node": ">=24",
    "npm": ">=11"
  }
}
```

## Impedire la pubblicazione con private {#private}
sintassi: "private": true
cosa: Con `private` a `true` npm rifiuta di pubblicare il pacchetto. Serve per le app e per la radice di un workspace, che non vanno nel registro.
cerca: private pubblicare bloccare errore sicurezza app workspace radice npm publish
livello: base
vedi: npm.publish, npm.workspaces
prova: sintassi

È una protezione contro i `npm publish` fatti per sbaglio.

```json
{
  "name": "rubrica-app",
  "version": "1.0.0",
  "private": true
}
```

## Descrizione, parole chiave e licenza {#metadati}
sintassi: "description", "keywords", "license", "author", "repository"
cosa: I campi che descrivono il pacchetto agli altri e al sito `npmjs.com`: servono per la ricerca e per sapere come si può riusare il codice.
cerca: description keywords license licenza author repository homepage metadati registro ricerca
livello: medio
vedi: npm.publish, cargo.metadati
prova: sintassi

La licenza si scrive con un identificatore SPDX, come `MIT` o `Apache-2.0`.

```json
{
  "name": "rubrica-contatti",
  "version": "0.3.0",
  "description": "Funzioni per gestire una rubrica di contatti",
  "keywords": ["rubrica", "contatti"],
  "license": "MIT",
  "author": "Anna Bianchi <anna@example.com>"
}
```

## Leggere e scrivere package.json da terminale {#pkg}
sintassi: npm pkg get campo · npm pkg set campo=valore
cosa: Legge o modifica un campo di `package.json` senza aprire il file. I campi annidati si indicano con il punto, per esempio `scripts.lint`.
cerca: pkg get set delete modificare campo json riga di comando automazione script
livello: avanzato
vedi: npm.scripts
prova: sintassi

Utile negli script di automazione, dove modificare il JSON a mano è fragile.

```bash
npm pkg get version
npm pkg set scripts.lint="eslint ."
npm pkg delete scripts.lint
```
