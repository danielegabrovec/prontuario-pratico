---
argomento: avvio
titolo: Avvio e struttura
intro: Eseguire file e codice, ricaricare da soli, moduli ES o CommonJS, TypeScript senza compilare.
---

## Eseguire un file {#esegui-file}
sintassi: node [opzioni] file [argomenti]
cosa: Avvia un programma: Node legge il file, lo esegue e termina quando non c’è più lavoro da fare.
cerca: node run avviare lanciare script eseguire programma terminale mjs
concetto: avvio.eseguire
livello: base
prova: sintassi
vedi: node.opzioni-node, node.watch

Se il file ha estensione `.mjs` è un modulo ES; con `.cjs` è CommonJS; con `.js` dipende da `package.json`.

```bash
node app.mjs
node app.mjs Anna 42
```

## Provare il codice nel REPL {#repl}
sintassi: node
cosa: Senza argomenti Node apre una console interattiva: scrivi un’espressione e vedi subito il risultato.
cerca: repl interattivo console prompt provare esperimenti help terminale
concetto: avvio.interattivo
livello: base
prova: sintassi

Nel REPL `_` contiene l’ultimo risultato, `.help` elenca i comandi e `.exit` (o Ctrl+D) esce.

```bash
node
```

## Eseguire codice da riga di comando {#eval-riga}
sintassi: node -e "codice" · node -p "espressione"
cosa: Esegue una riga di JavaScript senza creare un file; `-p` stampa anche il valore dell’espressione.
cerca: eval print one-liner riga comando -e -p inline script veloce
livello: base
prova: sintassi

In PowerShell e cmd usa le virgolette doppie fuori e le singole dentro.

```bash
node -e "console.log(2 ** 10)"
node -p "new Date().getFullYear()"
```

## Riavviare il programma a ogni modifica {#watch}
sintassi: node --watch file
cosa: Rilancia il programma da solo ogni volta che salvi il file o un modulo che importa.
cerca: watch riavvio automatico sviluppo hot reload nodemon salvataggio watch-path
livello: base
prova: sintassi
vedi: node.avvio-env-file

Con `--watch-path=./src` controlli una cartella precisa invece dei soli file importati.

```bash
node --watch server.mjs
node --watch-path=./src server.mjs
```

## Caricare un file .env all’avvio {#avvio-env-file}
sintassi: node --env-file=percorso file
cosa: Legge le coppie `NOME=valore` del file e le mette in `process.env` prima di eseguire il programma.
cerca: env-file dotenv variabili ambiente configurazione segreti avvio env-file-if-exists
concetto: processo.dotenv
livello: base
prova: sintassi
vedi: node.dotenv, node.env-leggi

Se il file può mancare usa `--env-file-if-exists=.env`. Puoi ripetere l’opzione: vale l’ultimo valore.

```bash
node --env-file=.env app.mjs
node --env-file=.env --env-file=.env.locale app.mjs
```

## Scegliere tra modulo ES e CommonJS {#esm-o-cjs}
sintassi: import … from '…' (ES) · require('…') (CommonJS)
cosa: Un file `.mjs` è un modulo ES: usa `import`/`export`, non ha `require` e ha `import.meta`.
cerca: esm commonjs cjs mjs require is not defined ES module scope ERR_REQUIRE_ESM
livello: base
vedi: node.package-type, node.require-esm

I file `.cjs` fanno l’opposto: `require` e `module.exports`, senza `import` statico. Il formato nuovo è quello ES.

```js
console.log(typeof require)
console.log(typeof import.meta.url)
console.log(typeof module)
```

```uscita
undefined
string
undefined
```

## Scegliere il tipo di modulo in package.json {#package-type}
sintassi: "type": "module" | "commonjs"
cosa: Il campo `type` stabilisce come Node legge i file `.js` vicini: come moduli ES o come CommonJS.
cerca: package.json type module commonjs esm Cannot use import statement outside a module
livello: base
prova: sintassi
vedi: node.esm-o-cjs

Senza il campo, i `.js` sono CommonJS. Con `"type": "module"` i file CommonJS devono chiamarsi `.cjs`.

```json
{
  "name": "rubrica",
  "version": "1.0.0",
  "type": "module"
}
```

## Eseguire TypeScript senza compilare {#typescript-strip}
sintassi: node file.ts
cosa: Node 24 esegue direttamente i file `.ts` togliendo le annotazioni di tipo, senza controllarle.
cerca: typescript ts strip types type stripping eseguire senza tsc erasable syntax
livello: medio
prova: sintassi
vedi: node.esegui-file, ts.node-esegui-ts

Funziona solo con la sintassi «cancellabile»: niente `enum` né `namespace` (servirebbe `--experimental-transform-types`). Gli import vanno scritti con l’estensione `.ts`. I tipi si controllano a parte, con `tsc --noEmit`.

```bash
node app.ts
node --experimental-transform-types app.ts
```

## Controllare la sintassi senza eseguire {#check}
sintassi: node --check file
cosa: Legge il file e segnala gli errori di sintassi, senza lanciare il programma.
cerca: check sintassi syntax errore controllo lint compilazione verifica -c
livello: base
prova: sintassi

Non trova gli import mancanti né gli errori di logica: solo codice scritto male.

```bash
node --check app.mjs
```

## Sapere quale versione di Node è in uso {#versione}
sintassi: process.version · process.versions
cosa: `process.version` è la versione di Node, `process.versions` quella di Node e delle sue librerie (V8, OpenSSL…).
cerca: version versione node --version v8 process.versions release lts
livello: base
uscita: varia

Da terminale: `node --version` o `node -v`.

```js
console.log(process.version)
console.log(process.versions.v8)
```

## Eseguire uno script di package.json {#run-script}
sintassi: node --run nome
cosa: Esegue uno degli script del campo `scripts` direttamente con Node, più veloce di `npm run`.
cerca: run scripts package.json comando alias npm run build dev start
concetto: build.script
livello: medio
da: Node 22
prova: sintassi

Non supporta gli script `pre` e `post` come fa npm.

```bash
node --run build
node --run dev -- --porta 4000
```

## Passare le opzioni a Node o allo script {#opzioni-node}
sintassi: node [opzioni di Node] file [argomenti dello script]
cosa: Le opzioni prima del nome del file sono per Node, quelle dopo arrivano al programma in `process.argv`.
cerca: opzioni flag argv max-old-space-size memoria argomenti separare node options
livello: medio
prova: sintassi
vedi: node.argv

Per impostare le opzioni in modo stabile esiste la variabile `NODE_OPTIONS`.

```bash
node --max-old-space-size=4096 app.mjs --porta 8080
```

## Rendere uno script eseguibile con lo shebang {#shebang}
sintassi: #!/usr/bin/env node
cosa: La prima riga dice al sistema (Linux e macOS) di aprire il file con Node, così lo lanci come `./saluta.mjs`.
cerca: shebang hashbang eseguibile cli chmod bin env script linux macos
livello: medio
vedi: js.hashbang

Serve anche `chmod +x saluta.mjs`. Node ignora la riga quando legge il file; per i comandi installati con npm si usa il campo `bin`.

```js
#!/usr/bin/env node
console.log('script eseguibile')
```

```uscita
script eseguibile
```

## Limitare i permessi del programma {#permessi}
sintassi: node --permission --allow-fs-read=percorso file
cosa: Con `--permission` il programma non può leggere, scrivere o avviare processi se non glielo consenti.
cerca: permission sicurezza sandbox allow-fs-read allow-fs-write allow-child-process permessi
livello: avanzato
vedi: node.sec-permission-errore
prova: sintassi

Non è un isolamento completo: protegge da errori e da codice poco fidato, non da attacchi mirati.

```bash
node --permission --allow-fs-read=./dati --allow-fs-write=./uscita app.mjs
```
