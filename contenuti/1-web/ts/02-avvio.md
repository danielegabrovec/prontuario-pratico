---
argomento: avvio
titolo: Avvio: tsc, tsconfig ed esecuzione
intro: Installare il compilatore, controllare i tipi ed eseguire un file TypeScript.
---

## Installare TypeScript in un progetto {#installa-typescript}
sintassi: npm install --save-dev typescript
cosa: Aggiunge il compilatore `tsc` alle dipendenze di sviluppo: la versione resta fissata nel progetto.
cerca: npm install tsc compilatore dipendenza devDependencies setup installazione
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: ts.tsc-init, ts.tsc-versione

Installarlo nel progetto, e non globale, garantisce che tutti usino la stessa versione.

```bash
npm install --save-dev typescript
```

## Controllare la versione di tsc {#tsc-versione}
sintassi: npx tsc --version
cosa: Stampa la versione del compilatore che `npx` trova nel progetto.
cerca: version versione tsc quale compilatore installato -v
livello: base
prova: sintassi
vedi: ts.installa-typescript

```bash
npx tsc --version
```

## Creare il file tsconfig.json {#tsc-init}
sintassi: npx tsc --init
cosa: Genera un `tsconfig.json` iniziale nella cartella corrente, con le opzioni principali già elencate.
cerca: init tsconfig creare configurazione progetto nuovo file iniziale
concetto: build.configurazione
livello: base
prova: fermo
vedi: ts.tsconfig-minimo

Se il file esiste già, il comando non lo sovrascrive.

```bash
npx tsc --init
```

## Scrivere un tsconfig.json minimo {#tsconfig-minimo}
sintassi: { "compilerOptions": { … }, "include": [cartelle] }
cosa: Poche opzioni bastano per un progetto che Node esegue: modulo moderno, controlli rigorosi e nessun file emesso.
cerca: tsconfig compilerOptions target module nodenext include configurazione esempio
livello: base
prova: sintassi
vedi: ts.tsc-controlla, ts.tsc-strict

`noEmit` lascia il compito di eseguire il codice a Node o a un altro strumento: `tsc` si limita a controllare.

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

## Controllare i tipi senza produrre file {#tsc-controlla}
sintassi: npx tsc --noEmit
cosa: Controlla tutto il progetto secondo `tsconfig.json` ma non scrive nessun file `.js`.
cerca: noEmit controllo tipi verificare errori ci lint build senza output
concetto: build.controlla
livello: base
prova: sintassi
vedi: ts.tsc-osserva, ts.node-esegui-ts

Il comando esce con codice diverso da zero se trova errori: è quello da mettere negli script e nella CI.

```bash
npx tsc --noEmit
```

## Compilare un solo file {#tsc-compila-file}
sintassi: npx tsc file.ts
cosa: Compila quel file in JavaScript accanto all’originale, con le opzioni predefinite.
cerca: compilare singolo file js output genera app.ts senza tsconfig
concetto: build.compila
livello: base
prova: fermo
vedi: ts.tsc-progetto

Quando passi dei file a `tsc`, il `tsconfig.json` viene ignorato: per usarlo scrivi `tsc` da solo oppure `tsc -p`.

```bash
npx tsc app.ts
```

## Compilare il progetto con il suo tsconfig {#tsc-progetto}
sintassi: npx tsc -p percorso/tsconfig.json
cosa: Compila tutti i file indicati dalla configurazione; con `-p` scegli quale file di configurazione usare.
cerca: project -p tsconfig compilare progetto outDir build alternativo
concetto: build.compila
livello: medio
prova: fermo
vedi: ts.tsc-controlla

```bash
npx tsc -p tsconfig.json
```

## Attivare i controlli rigorosi {#tsc-strict}
sintassi: npx tsc --noEmit --strict
cosa: Accende in un colpo solo i controlli più severi: valori nulli, tipi impliciti `any`, `this` e altri.
cerca: strict strictNullChecks noImplicitAny rigoroso modalità severa flag
concetto: debug.avvisi
livello: base
prova: sintassi
vedi: ts.noimplicitany, ts.null-undefined

Per un progetto nuovo scrivi `"strict": true` nel `tsconfig.json` e non pensarci più.

```bash
npx tsc --noEmit --strict
```

## Ricontrollare a ogni modifica {#tsc-osserva}
sintassi: npx tsc --noEmit --watch
cosa: Resta in ascolto e rilancia il controllo dei tipi ogni volta che salvi un file.
cerca: watch osserva ricompila automatico salvataggio sviluppo continuo -w
livello: base
prova: fermo
vedi: ts.tsc-controlla

Il comando non termina da solo: si ferma con Ctrl+C.

```bash
npx tsc --noEmit --watch
```

## Eseguire un file .ts con Node {#node-esegui-ts}
sintassi: node file.ts
cosa: Node 24 esegue un file TypeScript togliendo i tipi, senza compilare e senza controllarli.
cerca: node eseguire typescript type stripping strip types senza compilare ts diretto
concetto: avvio.eseguire
livello: base
prova: sintassi
vedi: ts.erasable-syntax-only, ts.tsc-controlla

Un errore di tipo non ferma l’esecuzione: i controlli restano affidati a `tsc --noEmit`.

```bash
node app.ts
```

## Eseguire un file .ts con tsx {#tsx-esegui}
sintassi: npx tsx file.ts
cosa: Esegue TypeScript anche con i costrutti che Node non toglie (`enum`); con `watch` rilancia il file a ogni modifica.
cerca: tsx esbuild eseguire ts ricarica watch enum alternativa node ts-node
livello: medio
prova: fermo
vedi: ts.node-esegui-ts

```bash
npx tsx watch app.ts
```

## Creare un progetto con Vite e TypeScript {#vite-ts}
sintassi: npm create vite@latest cartella -- --template vanilla-ts
cosa: Crea un progetto web con `tsconfig.json`, server di sviluppo e build già configurati.
cerca: vite vanilla-ts nuovo progetto web scaffold template create frontend
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: ts.tsc-init

Per React usa il modello `react-ts`.

```bash
npm create vite@latest rubrica -- --template vanilla-ts
```

## Vietare la sintassi che Node non toglie {#erasable-syntax-only}
sintassi: "erasableSyntaxOnly": true
cosa: Fa dare errore a `enum`, `namespace` con codice e proprietà nei parametri del costruttore: costrutti che Node non sa togliere.
cerca: erasable erasableSyntaxOnly enum namespace type stripping node compatibile opzione
livello: medio
prova: sintassi
da: TypeScript 5.8
vedi: ts.node-esegui-ts, ts.enum

Attivala se esegui i file `.ts` direttamente con Node.

```json
{
  "compilerOptions": {
    "erasableSyntaxOnly": true,
    "strict": true,
    "noEmit": true
  }
}
```
