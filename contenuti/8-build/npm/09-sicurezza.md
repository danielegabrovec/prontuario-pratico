---
argomento: sicurezza
titolo: Sicurezza delle dipendenze
intro: Cercare vulnerabilità, ridurre i rischi degli script di installazione e verificare da dove arrivano i pacchetti.
---

## Cercare vulnerabilità con npm audit {#audit}
sintassi: npm audit [--omit=dev] [--audit-level=livello]
cosa: Confronta le versioni installate con il database delle falle note e stampa i pacchetti a rischio, con gravità, percorso e versione che le corregge.
cerca: audit vulnerabilità sicurezza cve falle gravità high critical controllo dipendenze report
concetto: build.audit
livello: base
vedi: npm.audit-fix, npm.overrides
prova: sintassi

Con `--audit-level=high` il comando esce con errore solo per falle gravi o critiche: utile nella CI.

```bash
npm audit
npm audit --omit=dev --audit-level=high
```

## Correggere le vulnerabilità con npm audit fix {#audit-fix}
sintassi: npm audit fix [--dry-run] [--force]
cosa: Aggiorna i pacchetti vulnerabili alle versioni corrette che rispettano gli intervalli di `package.json`. Con `--dry-run` mostra cosa farebbe senza modificare nulla.
cerca: audit fix correggere vulnerabilità aggiornare automatico force dry-run risolvere falle
livello: medio
vedi: npm.audit, npm.overrides
prova: sintassi

`--force` accetta anche aggiornamenti con modifiche incompatibili: controlla poi che il progetto funzioni ancora.

```bash
npm audit fix --dry-run
npm audit fix
```

## Non eseguire gli script di installazione {#ignore-scripts}
sintassi: npm install --ignore-scripts
cosa: Alcuni pacchetti eseguono comandi (`preinstall`, `postinstall`) durante l’installazione, e un pacchetto malevolo può approfittarne. Con questa opzione non partono.
cerca: ignore-scripts postinstall preinstall supply chain malware sicurezza installazione script pacchetti
livello: medio
vedi: npm.ci, npm.pnpm-install
prova: sintassi

Alcuni pacchetti hanno bisogno dei loro script per funzionare, per esempio per scaricare un programma nativo. Per renderla permanente scrivi `ignore-scripts=true` nel file `.npmrc`.

```bash
npm install --ignore-scripts
npm ci --ignore-scripts
```

## Pubblicare con la provenienza {#provenance}
sintassi: npm publish --provenance
cosa: Allega al pacchetto una prova firmata di quale repository e quale processo di build lo hanno prodotto. Su `npmjs.com` compare un segno accanto alla versione.
cerca: provenance provenienza attestazione firma github actions oidc supply chain pubblicare build
livello: avanzato
vedi: npm.publish, npm.signatures
prova: fermo

Funziona solo da un sistema di CI supportato, come GitHub Actions con il permesso `id-token: write`.

```bash
npm publish --provenance --access public
```

## Verificare le firme dei pacchetti installati {#signatures}
sintassi: npm audit signatures
cosa: Controlla che i pacchetti scaricati abbiano una firma valida del registro e, dove c’è, la prova di provenienza. Segnala quelli modificati dopo la pubblicazione.
cerca: signatures firme verifica integrità registro provenienza audit pacchetti manomessi sicurezza
livello: avanzato
vedi: npm.provenance, npm.audit
prova: sintassi

Il controllo richiede un `package-lock.json` e una connessione al registro.

```bash
npm audit signatures
```
