---
argomento: pnpm-yarn
titolo: pnpm, Yarn, Corepack e Bun
intro: Gli altri gestori di pacchetti che leggono lo stesso package.json, e come scegliere quale usa il progetto.
---

## Installare le dipendenze con pnpm {#pnpm-install}
sintassi: pnpm install
cosa: Legge `package.json`, scarica i pacchetti in un negozio condiviso e crea `node_modules` con collegamenti a quei file. Scrive `pnpm-lock.yaml` al posto di `package-lock.json`.
cerca: pnpm install installare dipendenze pnpm-lock.yaml alternativa npm veloce spazio disco
concetto: build.installa-dipendenze
livello: medio
vedi: npm.install, npm.pnpm-store
prova: sintassi

Dalla versione 10 pnpm non esegue gli script di installazione dei pacchetti finché non li approvi con `pnpm approve-builds`.

```bash
npm install -g pnpm
pnpm install
```

## Aggiungere e togliere pacchetti con pnpm {#pnpm-add}
sintassi: pnpm add [-D] pacchetto · pnpm remove pacchetto
cosa: Equivale a `npm install` e `npm uninstall` con un pacchetto. Con `-D` il pacchetto va in `devDependencies`.
cerca: pnpm add remove aggiungere togliere dipendenza dev installare pacchetto
concetto: build.aggiungi-dipendenza
livello: medio
vedi: npm.install-pacchetto, npm.uninstall
prova: sintassi

`pnpm remove` ha anche gli alias `rm`, `uninstall` e `un`.

```bash
pnpm add dayjs
pnpm add -D vitest
pnpm remove dayjs
```

## Eseguire un pacchetto con pnpm dlx {#pnpm-dlx}
sintassi: pnpm dlx pacchetto [argomenti]
cosa: È l’equivalente di `npx` per pnpm: scarica il pacchetto in una cartella temporanea e lo esegue. Non usa i programmi installati nel progetto.
cerca: dlx pnpm npx esegui senza installare temporaneo create generatore pnpm create
concetto: build.esegui-strumento
livello: medio
vedi: npm.npx
prova: sintassi

Per un programma già installato nel progetto usa `pnpm exec nome`.

```bash
pnpm dlx serve dist
pnpm exec tsc --version
```

## Il negozio condiviso di pnpm {#pnpm-store}
sintassi: pnpm store path · pnpm store prune
cosa: pnpm tiene una sola copia di ogni versione di pacchetto su disco e la collega ai progetti con hard link: più progetti, poco spazio. `prune` elimina i pacchetti che nessun progetto usa più.
cerca: store negozio condiviso hard link spazio disco cache pnpm prune path pulizia
livello: avanzato
vedi: npm.pnpm-install
prova: sintassi

Il negozio deve stare sullo stesso disco dei progetti, altrimenti pnpm copia i file invece di collegarli.

```bash
pnpm store path
pnpm store prune
```

## Comandi equivalenti tra npm, pnpm e Yarn {#equivalenze}
sintassi: npm → pnpm → yarn
cosa: Una tabella per passare da un gestore all’altro. I tre leggono gli stessi script di `package.json`, cambiano il nome del lock e di alcuni comandi.
cerca: equivalenze confronto npm pnpm yarn comandi tabella migrare passare gestore pacchetti
livello: medio
vedi: npm.yarn-base, npm.pnpm-add
prova: doc

Yarn 1 (classic) ha altre opzioni: la tabella vale per Yarn 2 e successivi.

```text
npm install            pnpm install                    yarn install
npm install dayjs      pnpm add dayjs                  yarn add dayjs
npm install -D vitest  pnpm add -D vitest              yarn add -D vitest
npm uninstall dayjs    pnpm remove dayjs               yarn remove dayjs
npm run build          pnpm build                      yarn build
npx serve              pnpm dlx serve                  yarn dlx serve
npm ci                 pnpm install --frozen-lockfile  yarn install --immutable
package-lock.json      pnpm-lock.yaml                  yarn.lock
```

## Yarn: i comandi di base {#yarn-base}
sintassi: yarn · yarn add pacchetto · yarn remove pacchetto
cosa: Yarn è un altro gestore di pacchetti con gli stessi script di `package.json`. `yarn` da solo installa tutto; `yarn nome` lancia lo script `nome`.
cerca: yarn install add remove dlx yarn.lock berry classic alternativa npm comandi
livello: medio
vedi: npm.equivalenze, npm.corepack-abilita
prova: sintassi

Le versioni 2 e successive si scelgono per progetto con `yarn set version stable`, senza installare nulla di globale.

```bash
yarn
yarn add dayjs
yarn add -D vitest
yarn remove dayjs
yarn build
```

## Attivare Corepack {#corepack-abilita}
sintassi: corepack enable
cosa: Corepack crea i comandi `pnpm` e `yarn` e usa la versione scelta dal progetto con `packageManager`, scaricandola alla prima esecuzione. Così tutta la squadra usa la stessa.
cerca: corepack enable pnpm yarn versione gestore pacchetti squadra attivare
livello: avanzato
vedi: npm.package-manager
prova: fermo

Da Node 25 non è più incluso: si installa con `npm install -g corepack`.

```bash
corepack enable
corepack enable pnpm
```

## Fissare il gestore del progetto con packageManager {#package-manager}
sintassi: "packageManager": "gestore@versione"
cosa: Indica quale gestore e quale versione usa il progetto. Corepack la rispetta e, se usi un altro gestore, si rifiuta di eseguire i comandi.
cerca: packageManager corepack pnpm yarn npm versione gestore progetto fissare squadra
livello: avanzato
vedi: npm.corepack-abilita
prova: sintassi

Il valore comprende il numero di versione completo, per esempio `pnpm@10.0.0`.

```json
{
  "name": "rubrica-app",
  "private": true,
  "packageManager": "pnpm@10.0.0"
}
```

## Bun come gestore di pacchetti {#bun}
sintassi: bun install · bun add pacchetto · bun run script · bunx pacchetto
cosa: Bun è un runtime JavaScript con un gestore di pacchetti molto veloce, che legge `package.json`. `bun add` aggiunge, `bun run` lancia gli script, `bunx` fa da `npx`.
cerca: bun bunx bun.lock runtime alternativa npm veloce install add run gestore
livello: avanzato
vedi: npm.equivalenze
prova: sintassi

Può essere usato come gestore di pacchetti anche in progetti che girano su Node.

```bash
bun install
bun add dayjs
bun run build
bunx serve dist
```
