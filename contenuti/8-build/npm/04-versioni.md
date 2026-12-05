---
argomento: versioni
titolo: Versioni e semver
intro: Leggere e scrivere le versioni dei pacchetti: intervalli, numeri e sostituzioni.
---

## Accettare aggiornamenti compatibili con ^ {#caret}
sintassi: "pacchetto": "^MAJOR.MINOR.PATCH"
cosa: Il circonflesso ammette le versioni più nuove che non cambiano la prima cifra diversa da zero: `^1.4.2` accetta `1.4.3` e `1.9.0`, ma non `2.0.0`.
cerca: caret circonflesso semver compatibile major minor patch aggiornamenti intervallo versione
livello: base
vedi: npm.tilde, npm.esatta, cargo.semver
prova: sintassi

Una versione è MAJOR.MINOR.PATCH: la prima cifra cambia con modifiche incompatibili, la seconda con novità compatibili, la terza con correzioni. Con `^0.3.1` si accettano solo le `0.3.x`.

```json
{
  "dependencies": {
    "dayjs": "^1.11.13"
  }
}
```

## Accettare solo correzioni con ~ {#tilde}
sintassi: "pacchetto": "~MAJOR.MINOR.PATCH"
cosa: La tilde ammette solo le versioni con le stesse prime due cifre: `~1.4.2` accetta `1.4.3` e `1.4.9`, ma non `1.5.0`.
cerca: tilde patch correzioni semver restrittivo bugfix intervallo versione minor
livello: medio
vedi: npm.caret, npm.esatta
prova: sintassi

Utile per un pacchetto che nelle versioni minori cambia spesso comportamento.

```json
{
  "dependencies": {
    "express": "~5.1.0"
  }
}
```

## Bloccare una versione esatta {#esatta}
sintassi: "pacchetto": "x.y.z" · npm install -E pacchetto
cosa: Senza segni davanti, la versione è una sola: non viene mai aggiornata da sola. `npm install -E` (o `--save-exact`) scrive la versione esatta al posto dell’intervallo.
cerca: versione esatta pin bloccare fissare save-exact -E senza circonflesso riproducibile
livello: medio
vedi: npm.caret, npm.save-exact, npm.package-lock
prova: sintassi

Il lock blocca già le versioni installate; la versione esatta in `package.json` impedisce anche gli aggiornamenti futuri.

```json
{
  "dependencies": {
    "dayjs": "1.11.13"
  }
}
```

## Intervalli di versioni {#intervalli}
sintassi: ">=1.2.0 <2.0.0" · "1.x" · "1.2.0 - 1.8.0" · "A || B"
cosa: Oltre a `^` e `~` puoi scrivere confronti (`>=`, `<`), jolly (`1.x`, `*`), intervalli con trattino e alternative con `||`. Gli spazi significano «e».
cerca: intervallo range semver maggiore minore jolly x star alternativa or confronto versioni
livello: avanzato
vedi: npm.caret
prova: sintassi

Le dipendenze peer usano spesso le alternative, come `^18 || ^19`.

```json
{
  "dependencies": {
    "a": ">=1.2.0 <2.0.0",
    "b": "1.x",
    "c": "1.2.0 - 1.8.0",
    "d": "^18 || ^19"
  }
}
```

## Vedere le versioni di un pacchetto {#view}
sintassi: npm view pacchetto [campo]
cosa: Interroga il registro e mostra informazioni su un pacchetto, senza installarlo. Con `version` stampa l’ultima, con `versions` tutte, con `dist-tags` le etichette.
cerca: view info show versioni disponibili registro ultima dist-tags cercare pacchetto
livello: medio
vedi: npm.install-versione
prova: fermo

Il comando usa la rete e non modifica il progetto.

```bash
npm view dayjs version
npm view dayjs versions --json
npm view dayjs dist-tags
```

## Alzare la versione con npm version {#version}
sintassi: npm version patch | minor | major | prerelease
cosa: Aumenta la versione in `package.json` e nel lock, poi crea un commit e un tag Git, se la cartella è un repository pulito. Si lancia prima di pubblicare.
cerca: version patch minor major prerelease bump incrementare release tag git semver preid
concetto: build.imposta-versione
livello: medio
vedi: npm.publish, npm.name-version
prova: sintassi

Per alzare il numero senza commit né tag aggiungi `--no-git-tag-version`.

```bash
npm version patch
npm version minor
npm version major
npm version prerelease --preid=beta
```

## Salvare sempre versioni esatte con .npmrc {#save-exact}
sintassi: save-exact=true
cosa: Con questa riga nel file `.npmrc` ogni `npm install` scrive la versione senza circonflesso. Il file vale per la cartella dove lo metti, o per tutto l’utente se sta nella home.
cerca: npmrc save-exact configurazione predefinito prefix versione esatta file impostazioni
livello: avanzato
vedi: npm.esatta
prova: doc

Le stesse impostazioni si scrivono anche da terminale con `npm config set save-exact true`.

```ini
save-exact=true
```

## Forzare la versione di una dipendenza {#overrides}
sintassi: "overrides": { "pacchetto": "versione" }
cosa: Obbliga tutto l’albero delle dipendenze a usare la versione indicata, anche quando un altro pacchetto ne chiede una diversa. Serve per correggere una falla in una dipendenza indiretta.
cerca: overrides sostituire versione dipendenza indiretta transitiva vulnerabilità resolutions annidato
livello: avanzato
vedi: npm.audit-fix
prova: sintassi

Dopo la modifica lancia `npm install`: il lock viene riscritto con la versione indicata. Gli override si possono annidare per limitarli a un solo pacchetto.

```json
{
  "overrides": {
    "semver": "^7.7.0",
    "express": {
      "qs": "^6.14.0"
    }
  }
}
```

## Sapere le versioni di Node e di npm {#versione-npm}
sintassi: node --version · npm --version
cosa: Mostra la versione installata dei due programmi. Serve per sapere se rispetti il campo `engines` e quando segnali un problema.
cerca: versione node npm -v controllare installato quale versione aggiornare engines
livello: base
vedi: npm.engines, node.versione
prova: sintassi

Ogni versione di Node include una versione di npm.

```bash
node --version
npm --version
```

## Aggiornare npm {#npm-aggiorna}
sintassi: npm install -g npm@latest
cosa: Installa l’ultima versione di npm al posto di quella inclusa in Node. Per tornare a una versione precisa scrivi `npm@11` o un numero completo.
cerca: aggiornare npm upgrade ultima versione global update self npm@latest downgrade
livello: medio
vedi: npm.versione-npm, npm.install-globale
prova: fermo

Se l’installazione globale dà errori di permessi (EACCES), su Linux e macOS non usare `sudo`: installa Node con un gestore di versioni. Su Windows apri un terminale come amministratore.

```bash
npm install -g npm@latest
```
