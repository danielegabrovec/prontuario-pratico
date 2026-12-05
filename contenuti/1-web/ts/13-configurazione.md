---
argomento: configurazione
titolo: Opzioni di tsconfig.json
intro: Le opzioni più importanti del compilatore: strict e i suoi controlli, target, lib, cartelle di partenza e di arrivo, riferimenti tra progetti.
---

## Attivare tutti i controlli rigorosi {#strict}
sintassi: "strict": true
cosa: Accende in blocco i controlli sui valori nulli, sugli `any` impliciti, su `this`, sulle funzioni e sull’inizializzazione delle proprietà.
cerca: strict compilerOptions rigoroso severo strictNullChecks noImplicitAny tsconfig opzione modalità
concetto: build.configurazione
livello: base
prova: sintassi
ex: pl:typescript/ts-rif-moduli-e-compilazione#4
vedi: ts.tsc-strict, ts.strict-uno, ts.tsconfig-minimo

In TypeScript 7 `strict` è acceso anche se non scrivi niente (prima partiva spenta); per un progetto vecchio scrivi `"strict": false` e riaccendila poco alla volta.

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

## Spegnere un solo controllo di strict {#strict-uno}
sintassi: "strict": true, "controllo": false
cosa: Le opzioni singole hanno la precedenza su `strict`: tieni quasi tutto acceso e disattivi solo quello che non puoi ancora rispettare.
cerca: strictPropertyInitialization strictNullChecks strictFunctionTypes disattivare eccezione opzione singola
livello: medio
prova: sintassi
vedi: ts.strict, ts.non-inizializzata

Quelle comprese in `strict` sono `strictNullChecks`, `noImplicitAny`, `noImplicitThis`, `alwaysStrict`, `strictBindCallApply`, `strictFunctionTypes`, `strictPropertyInitialization`, `strictBuiltinIteratorReturn` e `useUnknownInCatchVariables`.

```json
{
  "compilerOptions": {
    "strict": true,
    "strictPropertyInitialization": false
  }
}
```

## Capire l’errore su catch con unknown {#use-unknown-catch}
sintassi: catch (errore) { errore.message }
cosa: Con `strict` la variabile del `catch` ha tipo `unknown`: prima di leggerne le proprietà devi verificare che sia un `Error`.
cerca: useUnknownInCatchVariables catch unknown errore TS18046 eccezione variabile error.message
livello: medio
atteso: errore
vedi: ts.unknown, ts.restringi-instanceof

Errore: `errore` è di tipo `unknown`. Scrivi `if (errore instanceof Error)` prima di usare `errore.message`.

```ts
try {
  JSON.parse('{')
} catch (errore) {
  console.log(errore.message)
}
```

## Scegliere la versione di JavaScript prodotta {#target}
sintassi: "target": "es2024"
cosa: Decide la sintassi del JavaScript emesso: le novità più recenti del `target` vengono riscritte in forme più vecchie.
cerca: target ES2022 ES2024 esnext versione javascript sintassi downlevel compilatore emissione
livello: medio
prova: sintassi
vedi: ts.lib, ts.module-resolution-nodenext

Il `target` non aggiunge funzioni mancanti: se l’ambiente non ha `Array.prototype.at`, riscrivere la sintassi non lo risolve. Il valore predefinito di TypeScript 7 è `es2025`, e `es5` non esiste più.

```json
{
  "compilerOptions": {
    "target": "es2024"
  }
}
```

## Lasciare import ed export come sono {#module-preserve}
sintassi: "module": "preserve"
cosa: `tsc` non riscrive i moduli: import ed export restano come scritti, perché li elaborerà un bundler.
cerca: module preserve bundler esbuild vite import export intatto formato moduli emissione
livello: avanzato
prova: sintassi
da: TypeScript 5.4
vedi: ts.module-resolution-bundler, ts.module-resolution-nodenext

```json
{
  "compilerOptions": {
    "module": "preserve",
    "noEmit": true
  }
}
```

## Scegliere quali librerie di tipi caricare {#lib}
sintassi: "lib": ["es2024", "dom"]
cosa: Elenca le API che il compilatore conosce: la libreria standard di JavaScript e, se vuoi, il DOM del browser.
cerca: lib librerie tipi es2024 esnext dom webworker api standard ambiente opzione
livello: base
prova: sintassi
vedi: ts.lib-dom, ts.target

Se scrivi `lib`, sostituisce la lista predefinita: togliendo `dom` perdi `document` e `window`.

```json
{
  "compilerOptions": {
    "lib": ["es2024"]
  }
}
```

## Leggere un indice può restituire undefined {#nouncheckedindexedaccess}
sintassi: "noUncheckedIndexedAccess": true
cosa: Aggiunge `undefined` al tipo di `array[i]` e di `oggetto[chiave]`: ti obbliga a controllare che l’elemento esista.
cerca: noUncheckedIndexedAccess indice array undefined elemento chiave controllo opzione sicurezza
livello: medio
prova: sintassi
da: TypeScript 4.1
ex: pl:typescript/ts-rif-moduli-e-compilazione#5
vedi: ts.firma-indice, ts.tipo-indicizzato

Non fa parte di `strict`: va attivata a parte, e `tsc --init` di TypeScript 7 la scrive già accesa. È fra i controlli che più spesso evitano un errore a runtime.

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}
```

## Distinguere facoltativo da undefined {#exactoptional}
sintassi: "exactOptionalPropertyTypes": true
cosa: Con questa opzione `nome?: string` accetta il testo o l’assenza della proprietà, ma non il valore `undefined` scritto a mano.
cerca: exactOptionalPropertyTypes facoltativo undefined proprietà opzionale assenza differenza opzione precisa TS2375
livello: avanzato
prova: sintassi
da: TypeScript 4.4
vedi: ts.proprieta-facoltativa, ts.nouncheckedindexedaccess

Se vuoi ammettere `undefined`, scrivilo: `nome?: string | undefined`. Anche questa è accesa nel file di `tsc --init`.

```json
{
  "compilerOptions": {
    "exactOptionalPropertyTypes": true
  }
}
```

## Compilare ogni file da solo per Vite ed esbuild {#isolated-modules}
sintassi: "isolatedModules": true
cosa: Vieta il codice che non si può compilare guardando un file solo, come riesportare un tipo senza `type`: serve a Vite, esbuild e Babel.
cerca: isolatedModules esbuild babel vite swc transpile file singolo const enum re-export tipo
livello: medio
prova: sintassi
vedi: ts.verbatim-module-syntax, ts.module-detection

Vale anche per Node, che toglie i tipi un file per volta.

```json
{
  "compilerOptions": {
    "isolatedModules": true
  }
}
```

## Saltare il controllo dei file di dichiarazione {#skip-lib-check}
sintassi: "skipLibCheck": true
cosa: `tsc` non controlla i file `.d.ts`, nemmeno quelli di `node_modules`: la compilazione è più veloce e meno sensibile ai difetti di librerie altrui.
cerca: skipLibCheck d.ts node_modules errori librerie velocizzare compilazione tipi esterni opzione
livello: medio
prova: sintassi
vedi: ts.file-dts

I tuoi `.d.ts` non vengono controllati: un errore lì dentro passa inosservato.

```json
{
  "compilerOptions": {
    "skipLibCheck": true
  }
}
```

## Separare sorgenti e file prodotti {#outdir-rootdir}
sintassi: "rootDir": "src", "outDir": "dist"
cosa: `rootDir` è la radice dei sorgenti e `outDir` la cartella dove `tsc` scrive il JavaScript, con la stessa struttura.
cerca: outDir rootDir dist build cartella output sorgenti src emissione struttura compilare
livello: base
prova: sintassi
vedi: ts.tsc-progetto, ts.include-exclude

Se non indichi `rootDir`, il compilatore lo ricava dai file: la struttura di `dist` può cambiare quando aggiungi un file fuori da `src`.

```json
{
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"]
}
```

## Scegliere quali file compilare {#include-exclude}
sintassi: "include": [modelli], "exclude": [modelli]
cosa: `include` elenca cartelle e modelli di file da compilare; `exclude` ne toglie alcuni da quell’elenco.
cerca: include exclude files glob modelli file cartelle esclusioni test sorgenti progetto
livello: base
prova: sintassi
vedi: ts.outdir-rootdir, ts.tsconfig-minimo

`exclude` agisce solo su `include`: un file escluso ma importato da un altro viene compilato lo stesso.

```json
{
  "include": ["src/**/*"],
  "exclude": ["**/*.test.ts", "dist"]
}
```

## Dividere un progetto in parti con references {#references}
sintassi: "references": [{ "path": "./cartella" }]
cosa: Indica altri progetti da compilare prima di questo: ogni parte ha il suo `tsconfig.json` con `composite: true` e si compila con `tsc -b`.
cerca: project references composite tsc -b build monorepo progetti riferimenti incrementale workspace
concetto: build.workspace
livello: avanzato
prova: sintassi
da: TypeScript 3.0
vedi: ts.extends-config, ts.tsc-progetto

Con `files: []` il progetto radice non compila niente da solo e coordina soltanto le parti.

```json
{
  "files": [],
  "references": [
    { "path": "./libreria" },
    { "path": "./app" }
  ]
}
```

## Ereditare la configurazione da un altro file {#extends-config}
sintassi: "extends": "./tsconfig.base.json"
cosa: Parte dalle opzioni di un altro file e sovrascrive solo quelle che scrivi: utile per tenere uguali le regole in più progetti.
cerca: extends tsconfig base ereditare configurazione condivisa monorepo sovrascrivere pacchetto
livello: medio
prova: sintassi
vedi: ts.references, ts.tsconfig-minimo

I percorsi del file base sono relativi al file base. `include` e `exclude` del figlio sostituiscono quelli del padre.

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist"
  },
  "include": ["src"]
}
```

## Bloccare i file prodotti se ci sono errori {#no-emit-on-error}
sintassi: "noEmitOnError": true
cosa: Se il controllo dei tipi trova un errore, `tsc` non scrive nessun file: non puoi pubblicare per sbaglio codice che non passa.
cerca: noEmitOnError errori emissione build bloccare output compilazione ci pubblicazione sicurezza
livello: medio
prova: sintassi
vedi: ts.tsc-controlla, ts.outdir-rootdir

Senza questa opzione `tsc` scrive il JavaScript anche in presenza di errori di tipo.

```json
{
  "compilerOptions": {
    "noEmitOnError": true
  }
}
```

## Limitare i pacchetti @types caricati {#types-opzione}
sintassi: "types": ["node"]
cosa: Elenca i pacchetti `@types` caricati in automatico per tutti i file: in TypeScript 7 la lista parte vuota, quindi `node` o `jest` vanno scritti qui.
cerca: types @types pacchetti globali node jest caricare automatico opzione tsconfig TS2591
livello: medio
prova: sintassi
vedi: ts.installa-types, ts.lib, ts.ts2591-tipi-node

Un pacchetto non elencato si carica solo se lo importi: senza `node` qui, `process` e `Buffer` danno TS2591. Per i framework di test si può usare un `tsconfig` a parte.

```json
{
  "compilerOptions": {
    "types": ["node"]
  }
}
```

## Attivare controlli extra fuori da strict {#controlli-extra}
sintassi: "noUnusedLocals": true, "noImplicitReturns": true
cosa: Segnalano codice morto o dimenticanze: variabili e parametri mai usati, percorsi di una funzione che non restituiscono niente, `case` che continuano.
cerca: noUnusedLocals noUnusedParameters noImplicitReturns noFallthroughCasesInSwitch lint variabili inutilizzate controlli
livello: medio
prova: sintassi
vedi: ts.strict, ts.esaustivita-never

```json
{
  "compilerOptions": {
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

## Obbligare a scrivere override {#noimplicitoverride}
sintassi: "noImplicitOverride": true
cosa: Ogni metodo che ridefinisce quello di una classe base deve avere `override`: se il metodo base cambia nome, lo scopri subito.
cerca: noImplicitOverride override metodo classe base sottoclasse ereditarietà rinomina opzione obbligo TS4114 TS4113
livello: medio
prova: sintassi
da: TypeScript 4.3
vedi: ts.override, ts.strict

```json
{
  "compilerOptions": {
    "noImplicitOverride": true
  }
}
```

## Trattare ogni file come un modulo {#module-detection}
sintassi: "moduleDetection": "force"
cosa: Per impostazione predefinita un file è un modulo solo se contiene `import` o `export`; con `force` lo sono tutti e non ci sono nomi globali in conflitto.
cerca: moduleDetection force auto script modulo globale nomi conflitto ambito file TS2451
livello: avanzato
prova: sintassi
da: TypeScript 4.7
vedi: ts.isolated-modules, ts.declare-global

Senza questa opzione due file senza `import` che dichiarano la stessa costante si disturbano a vicenda.

```json
{
  "compilerOptions": {
    "moduleDetection": "force"
  }
}
```

## Controllare anche i file JavaScript {#allow-js}
sintassi: "allowJs": true, "checkJs": true
cosa: `allowJs` fa includere i `.js` nel progetto; `checkJs` applica loro il controllo dei tipi, come se avessero `// @ts-check`.
cerca: allowJs checkJs javascript js misto migrazione jsdoc controllo tipi file js progetto
livello: medio
prova: sintassi
vedi: ts.ts-check, ts.jsdoc-typedef

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true
  }
}
```

## Vedere la configurazione che tsc usa davvero {#show-config}
sintassi: npx tsc --showConfig
cosa: Stampa le opzioni risultanti, con `extends` già risolti e i valori predefiniti: il modo più rapido per capire perché un file è incluso o meno.
cerca: showConfig configurazione effettiva extends risolto debug opzioni tsconfig stampa listFiles
concetto: debug.ispeziona
livello: medio
prova: sintassi
vedi: ts.extends-config, ts.include-exclude

Per l’elenco dei file compilati aggiungi `--listFilesOnly`.

```bash
npx tsc --showConfig
```

## Vedere le righe del .ts negli errori (sourceMap) {#source-map}
sintassi: "sourceMap": true
cosa: `tsc` scrive accanto a ogni `.js` un file `.js.map`: debugger e messaggi d’errore mostrano le righe del `.ts` originale e non quelle del JavaScript prodotto.
cerca: sourceMap source map debug debugger .js.map stack trace enable-source-maps inlineSourceMap
livello: medio
prova: sintassi
vedi: ts.outdir-rootdir, js.source-maps, ts.node-esegui-ts

Per avere le righe giuste negli errori di Node lancia `node --enable-source-maps dist/app.js`. Con `node app.ts` non servono: i tipi sono sostituiti da spazi e le righe coincidono già.

```json
{
  "compilerOptions": {
    "outDir": "dist",
    "sourceMap": true
  }
}
```
