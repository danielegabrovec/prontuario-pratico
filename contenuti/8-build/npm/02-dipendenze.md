---
argomento: dipendenze
titolo: Dipendenze e node_modules
intro: Installare, togliere e aggiornare i pacchetti, e capire lock e cartella node_modules.
---

## Installare tutte le dipendenze {#install}
sintassi: npm install
cosa: Legge `package.json`, scarica i pacchetti elencati in `node_modules` e crea o aggiorna `package-lock.json`. Si lancia dopo aver clonato un progetto.
cerca: install i scaricare pacchetti dipendenze clone node_modules lock setup
concetto: build.installa-dipendenze
livello: base
vedi: npm.ci, npm.package-lock, cargo.lock
prova: sintassi

`npm i` è un’abbreviazione dello stesso comando.

```bash
git clone https://example.com/rubrica.git
cd rubrica
npm install
```

## Aggiungere un pacchetto {#install-pacchetto}
sintassi: npm install pacchetto
cosa: Scarica il pacchetto, lo mette in `node_modules` e lo scrive tra le `dependencies` di `package.json`, con il circonflesso davanti alla versione.
cerca: aggiungere pacchetto installare dipendenza add save npm i registro
concetto: build.aggiungi-dipendenza
livello: base
vedi: npm.install-dev, npm.install-versione, cargo.add
prova: sintassi

Non serve più `--save`: è già il comportamento predefinito.

```bash
npm install dayjs
npm install express cors
```

## Installare una versione precisa {#install-versione}
sintassi: npm install pacchetto@versione
cosa: Dopo la chiocciola puoi indicare una versione esatta, un intervallo o un’etichetta come `latest` o `next`. Vale anche per cambiare la versione di un pacchetto già installato.
cerca: versione specifica chiocciola latest next tag dist-tag intervallo downgrade pacchetto
livello: base
vedi: npm.caret, npm.view
prova: sintassi

Per tornare a una versione vecchia reinstalla il pacchetto con quella versione.

```bash
npm install dayjs@1.11.13
npm install dayjs@latest
npm install "dayjs@>=1.10 <2"
```

## Aggiungere una dipendenza di sviluppo {#install-dev}
sintassi: npm install -D pacchetto
cosa: Mette il pacchetto in `devDependencies`: serve mentre sviluppi (test, formattazione, build) e non finisce nelle installazioni di produzione.
cerca: dev devDependencies save-dev sviluppo test lint strumenti build -D
concetto: build.dipendenze-sviluppo
livello: base
vedi: npm.dependencies-campi, cargo.add-dev
prova: sintassi

`--save-dev` è la forma lunga di `-D`.

```bash
npm install -D vitest
npm install --save-dev prettier
```

## dependencies, devDependencies e gli altri campi {#dependencies-campi}
sintassi: "dependencies" · "devDependencies" · "optionalDependencies"
cosa: `dependencies` serve al programma in esecuzione, `devDependencies` solo a chi sviluppa, `optionalDependencies` può mancare senza far fallire l’installazione.
cerca: dependencies devDependencies optionalDependencies campi package.json produzione sviluppo
livello: base
vedi: npm.install-dev, npm.peer
prova: sintassi

Un’app che si compila con Vite tiene Vite in `devDependencies`: in produzione arrivano solo i file generati.

```json
{
  "dependencies": {
    "express": "^5.1.0"
  },
  "devDependencies": {
    "vitest": "^3.2.0"
  },
  "optionalDependencies": {
    "fsevents": "^2.3.3"
  }
}
```

## Togliere un pacchetto {#uninstall}
sintassi: npm uninstall pacchetto
cosa: Cancella il pacchetto da `node_modules` e lo toglie da `package.json` e dal lock. Funziona per tutti i tipi di dipendenza.
cerca: rimuovere eliminare disinstallare remove rm un pacchetto dipendenza
concetto: build.rimuovi-dipendenza
livello: base
vedi: npm.install-pacchetto, cargo.remove
prova: sintassi

`npm remove`, `npm rm` e `npm r` sono sinonimi.

```bash
npm uninstall dayjs
```

## Aggiornare i pacchetti {#update}
sintassi: npm update [pacchetto]
cosa: Porta i pacchetti all’ultima versione che rispetta gli intervalli di `package.json`, per esempio dentro `^1.2.0` arriva alla `1.9.0`, mai alla `2.0.0`.
cerca: update aggiornare upgrade pacchetti ultima versione intervallo semver lock
concetto: build.aggiorna-dipendenze
livello: base
vedi: npm.outdated, cargo.update
prova: sintassi

Per superare un salto di versione maggiore devi installare il pacchetto con `@latest`.

```bash
npm update
npm update dayjs
```

## Vedere i pacchetti da aggiornare {#outdated}
sintassi: npm outdated
cosa: Mostra una tabella con versione installata (Current), massima ammessa dall’intervallo (Wanted) e ultima pubblicata (Latest).
cerca: outdated obsoleti vecchi aggiornamenti disponibili current wanted latest controllo versioni
concetto: build.dipendenze-obsolete
livello: base
vedi: npm.update, npm.install-versione
prova: sintassi

Per riscrivere gli intervalli di `package.json` con le ultime versioni esiste lo strumento esterno `npx npm-check-updates -u`.

```bash
npm outdated
```

## Vedere l’albero delle dipendenze {#ls}
sintassi: npm ls [pacchetto] [--depth=n]
cosa: Mostra i pacchetti installati e le dipendenze dalle quali dipendono. Con un nome trovi dove e in quale versione compare.
cerca: ls list albero tree dipendenze installati versione duplicati depth transitive
concetto: build.albero-dipendenze
livello: medio
vedi: npm.node-modules, cargo.tree
prova: sintassi

`--depth=0` limita l’elenco ai pacchetti che hai scelto tu.

```bash
npm ls --depth=0
npm ls dayjs
```

## Installare esattamente dal lock con npm ci {#ci}
sintassi: npm ci
cosa: Cancella `node_modules` e reinstalla le versioni scritte in `package-lock.json`. Se lock e `package.json` non coincidono, si ferma con un errore.
cerca: ci continuous integration pipeline github actions riproducibile deploy installazione pulita
livello: base
vedi: npm.install, npm.package-lock
prova: sintassi

È il comando giusto per CI e Docker; in produzione aggiungi `--omit=dev` per saltare i pacchetti di sviluppo.

```bash
npm ci
npm ci --omit=dev
```

## Il file package-lock.json {#package-lock}
sintassi: npm install --package-lock-only
cosa: Registra la versione esatta di ogni pacchetto installato, anche indiretto, così tutti ottengono lo stesso `node_modules`. Va salvato in Git e non si modifica a mano.
cerca: lock lockfile package-lock versioni bloccate riproducibile git conflitto merge
concetto: build.blocca-versioni
livello: base
vedi: npm.ci, cargo.lock
prova: sintassi

In caso di conflitto Git sul lock, risolvi `package.json`, poi lancia `npm install` e lascia che npm rigeneri il file.

```bash
npm install --package-lock-only
git add package-lock.json
```

## Ricreare la cartella node_modules {#node-modules}
sintassi: rm -rf node_modules && npm install
cosa: Quando `node_modules` dà errori strani, cancellarla e reinstallare risolve quasi sempre. La cartella è generata: si può ricreare in qualsiasi momento.
cerca: cancellare reinstallare reset pulire node_modules errori strani corrotta cache rimuovere
concetto: build.pulisci
livello: base
vedi: npm.ci
prova: fermo

Su PowerShell il primo comando è `Remove-Item node_modules -Recurse -Force`. Non salvare mai `node_modules` in Git: aggiungila a `.gitignore`.

```bash
rm -rf node_modules
npm install
```

## Dipendenze peer {#peer}
sintassi: "peerDependencies": { "pacchetto": "intervallo" }
cosa: Un plugin o una libreria dichiara con `peerDependencies` quale versione di un altro pacchetto si aspetta che l’app abbia già installato. npm 7 e successivi le installa da solo.
cerca: peerDependencies peer plugin libreria react compatibilità versione ospite ERESOLVE
livello: avanzato
vedi: npm.legacy-peer-deps
prova: sintassi

Una libreria di componenti non include React: lo chiede come peer, così nell’app ne esiste una sola copia.

```json
{
  "name": "rubrica-componenti",
  "peerDependencies": {
    "react": ">=18",
    "react-dom": ">=18"
  }
}
```

## Ignorare i conflitti peer con --legacy-peer-deps {#legacy-peer-deps}
sintassi: npm install --legacy-peer-deps
cosa: Torna al comportamento di npm 6: non verifica le dipendenze peer. Sblocca un `ERESOLVE unable to resolve dependency tree`, ma lascia il conflitto irrisolto.
cerca: ERESOLVE unable resolve dependency tree peer dep ERR conflitto force legacy
livello: medio
vedi: npm.peer, npm.update
prova: sintassi

Prima di usarla prova ad aggiornare il pacchetto più vecchio. L’opzione `--force` è più drastica: ignora anche altri conflitti.

```bash
npm install --legacy-peer-deps
```

## Installare uno strumento per tutto il sistema {#install-globale}
sintassi: npm install -g pacchetto
cosa: Mette il pacchetto in una cartella globale e rende disponibile il suo comando in qualsiasi cartella. Con `npm ls -g` vedi cosa hai installato.
cerca: global globale -g strumento comando cli sistema installare tutto
concetto: build.installa-strumento
livello: medio
vedi: npm.npx, cargo.install
prova: fermo

Per gli strumenti usati dentro un progetto è meglio `npm install -D` e `npx`: ogni progetto ha la sua versione.

```bash
npm install -g typescript
npm ls -g --depth=0
```
