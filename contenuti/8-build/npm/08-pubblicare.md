---
argomento: pubblicare
titolo: Pubblicare un pacchetto
intro: Accedere al registro, scegliere i file da includere e pubblicare con npm publish.
---

## Accedere al registro con npm login {#login}
sintassi: npm login
cosa: Apre l’accesso al registro, di solito nel browser, con codice di verifica se hai la verifica in due passaggi. Il risultato è un token salvato nel file `.npmrc` della tua cartella personale.
cerca: login accesso registro account autenticazione token npmrc whoami 2fa npmjs
concetto: build.accedi-registro
livello: base
vedi: npm.publish, cargo.login
prova: fermo

Con `npm whoami` controlli con quale utente sei collegato.

```bash
npm login
npm whoami
```

## Pubblicare un pacchetto con npm publish {#publish}
sintassi: npm publish
cosa: Invia al registro il contenuto della cartella, con il nome e la versione di `package.json`. Ogni versione si pubblica una volta sola: per ripubblicare devi alzare il numero.
cerca: publish pubblicare registro npmjs rilascio release versione nuova pacchetto inviare
concetto: build.pubblica
livello: base
vedi: npm.publish-dry-run, npm.version, cargo.publish
prova: fermo

Una versione pubblicata non si può riutilizzare, nemmeno dopo averla ritirata con `npm unpublish`.

```bash
npm version patch
npm publish
```

## Provare la pubblicazione senza inviare {#publish-dry-run}
sintassi: npm publish --dry-run
cosa: Fa tutti i passi della pubblicazione e stampa l’elenco dei file che verrebbero inclusi e le dimensioni, ma non invia niente al registro.
cerca: dry-run prova simulare pubblicazione controllo file inclusi anteprima sicuro
concetto: build.simula-pubblicazione
livello: base
vedi: npm.publish, npm.pack, cargo.publish-dry-run
prova: fermo

Lancialo sempre prima di una pubblicazione vera: scopri subito se hai incluso un file riservato.

```bash
npm publish --dry-run
```

## Pubblicare un pacchetto con ambito pubblico {#access-public}
sintassi: npm publish --access public
cosa: I pacchetti con ambito, come `@rubrica/contatti`, nascono privati e i privati sono a pagamento: senza `--access public` la prima pubblicazione dà l’errore 402.
cerca: access public scoped privato restricted 402 payment required pubblicare ambito gratis
livello: medio
vedi: npm.scope, npm.publish
prova: fermo

Per non dimenticarlo, scrivi `"publishConfig": { "access": "public" }` in `package.json`.

```bash
npm publish --access public
```

## Scegliere i file da pubblicare con files {#files}
sintassi: "files": ["cartella", "file"]
cosa: Elenca i file e le cartelle che entrano nel pacchetto. `package.json`, `README` e la licenza ci sono sempre; il resto, come test e sorgenti, resta fuori.
cerca: files whitelist elenco file inclusi pacchetto dist pubblicare dimensione ridurre
livello: medio
vedi: npm.npmignore, npm.pack
prova: sintassi

Preferisci `files` a `.npmignore`: elenchi ciò che serve invece di ciò che va escluso, e un file nuovo non entra nel pacchetto per sbaglio.

```json
{
  "name": "rubrica-contatti",
  "version": "0.3.0",
  "files": [
    "dist",
    "README.md"
  ]
}
```

## Escludere file con .npmignore {#npmignore}
sintassi: .npmignore (un modello per riga)
cosa: Elenca i file da lasciare fuori dal pacchetto. Ha la stessa forma di `.gitignore`. Se non c’è, npm usa `.gitignore`; se c’è, `.gitignore` non conta più.
cerca: npmignore ignorare escludere file pacchetto gitignore test sorgenti pubblicazione modelli
livello: medio
vedi: npm.files
prova: doc

Il campo `files` ha la precedenza su `.npmignore` nella cartella principale.

```text
test/
src/
*.log
.env
```

## Creare il pacchetto in locale con npm pack {#pack}
sintassi: npm pack [--dry-run]
cosa: Crea un file `nome-versione.tgz` con lo stesso contenuto che `npm publish` invierebbe. Puoi aprirlo o installarlo in un altro progetto per provarlo.
cerca: pack tgz tarball archivio provare pacchetto locale installare file inclusi anteprima
livello: medio
vedi: npm.publish-dry-run, npm.files
prova: sintassi

Con `--dry-run` elenca i file senza creare l’archivio. Per usare il pacchetto in un altro progetto: `npm install ../rubrica-contatti-0.3.0.tgz`.

```bash
npm pack
npm pack --dry-run
```

## Usare un ambito con @nome {#scope}
sintassi: "name": "@ambito/pacchetto"
cosa: L’ambito (scope) è un prefisso che raggruppa i pacchetti di un utente o di un’organizzazione ed evita i conflitti di nome. Si installa con `npm install @ambito/pacchetto`.
cerca: scope ambito @nome organizzazione namespace pacchetto prefisso publishConfig access nome libero
livello: medio
vedi: npm.access-public, npm.name-version
prova: sintassi

L’ambito corrisponde al tuo nome utente o a quello di un’organizzazione di npm.

```json
{
  "name": "@rubrica/contatti",
  "version": "0.3.0",
  "publishConfig": {
    "access": "public"
  }
}
```
