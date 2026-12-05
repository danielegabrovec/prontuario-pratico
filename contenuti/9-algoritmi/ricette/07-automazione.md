---
argomento: automazione
titolo: Script e automazione
intro: Script per Bash, PowerShell, Python, Node e Git che fanno da soli il lavoro ripetitivo: backup, pulizie, controlli, hook.
---

## Bash: backup con la data e rotazione {#auto-bash-backup-rotazione}
tipo: ricetta
cosa: Crea un archivio `.tar.gz` con la data nel nome e tiene solo gli ultimi N, eliminando i più vecchi.
cerca: backup tar gz rotazione archivi vecchi date eliminare cartella copia di sicurezza
livello: medio
vedi: bash.ricetta-backup-data, bash.tar-crea, bash.data-oggi

### 1. Mettere la data nel nome
cosa: `date +%F` scrive `2027-05-03`: con questo formato l’ordine alfabetico coincide con l’ordine cronologico.

```bash
data=${DATA_OGGI:-$(date +%F)}
archivio="$destinazione/dati-$data.tar.gz"
```

### 2. Creare l’archivio
cosa: `-C` entra nella cartella madre, così nell’archivio non finiscono i percorsi assoluti.

```bash
tar -czf "$archivio" -C "$(dirname "$sorgente")" "$(basename "$sorgente")"
```

### 3. Elencare gli archivi in ordine
cosa: Il modello `dati-*.tar.gz` prende solo i backup di questa cartella; `sort` li mette dal più vecchio al più nuovo.

```bash
elenco=$(ls -1 "$destinazione"/dati-*.tar.gz | sort)
totale=$(echo "$elenco" | wc -l)
```

### 4. Eliminare i più vecchi
cosa: `head -n N` stampa le prime N righe: quelle sono i backup in eccesso.

```bash
echo "$elenco" | head -n $(( totale - quanti )) | while read -r vecchio; do
  rm -- "$vecchio"
done
```

### 5. Provare con una data finta
cosa: La variabile `DATA_OGGI` permette di simulare giorni diversi senza aspettare: in produzione non la imposti.

```bash
export DATA_OGGI=2027-05-03
```

### Completo

```bash
#!/usr/bin/env bash
# Backup con la data nel nome; si tengono solo gli ultimi N archivi.
set -euo pipefail

fai_backup() {
  local sorgente=$1 destinazione=$2 quanti=$3
  local nome data archivio elenco totale
  nome=$(basename "$sorgente")
  data=${DATA_OGGI:-$(date +%F)}
  archivio="$destinazione/$nome-$data.tar.gz"

  mkdir -p "$destinazione"
  tar -czf "$archivio" -C "$(dirname "$sorgente")" "$nome"
  echo "creato: $archivio"

  elenco=$(ls -1 "$destinazione"/"$nome"-*.tar.gz | sort)
  totale=$(echo "$elenco" | wc -l)
  if (( totale > quanti )); then
    echo "$elenco" | head -n $(( totale - quanti )) | while read -r vecchio; do
      rm -- "$vecchio"
      echo "eliminato: $vecchio"
    done
  fi
}

# prova: cartella di dati e cinque vecchi backup finti
mkdir -p dati backup
echo "Anna Bianchi" > dati/anna.txt
for giorno in 2027-04-28 2027-04-29 2027-04-30 2027-05-01 2027-05-02; do
  : > "backup/dati-$giorno.tar.gz"
done

export DATA_OGGI=2027-05-03
fai_backup dati backup 3
echo "rimasti:"
ls -1 backup
echo "contenuto dell’ultimo:"
tar -tzf backup/dati-2027-05-03.tar.gz
```

```uscita
creato: backup/dati-2027-05-03.tar.gz
eliminato: backup/dati-2027-04-28.tar.gz
eliminato: backup/dati-2027-04-29.tar.gz
eliminato: backup/dati-2027-04-30.tar.gz
rimasti:
dati-2027-05-01.tar.gz
dati-2027-05-02.tar.gz
dati-2027-05-03.tar.gz
contenuto dell’ultimo:
dati/
dati/anna.txt
```

## PowerShell: rinominare le foto per data {#auto-ps-rinomina-foto}
tipo: ricetta
cosa: Rinomina le foto in `AAAA-MM-GG_001.jpg` usando la data di modifica, con un contatore per ogni giorno e l’opzione `-WhatIf` per provare prima.
cerca: rinominare foto immagini data Rename-Item LastWriteTime contatore ShouldProcess WhatIf
livello: medio
vedi: ps.rinomina-blocco, ps.whatif, ps.cmdletbinding

### 1. Predisporre la funzione per -WhatIf
cosa: `SupportsShouldProcess` aggiunge `-WhatIf` e `-Confirm` alla funzione senza altro lavoro.

```powershell
function Rename-FotoPerData {
    [CmdletBinding(SupportsShouldProcess)]
    param([Parameter(Mandatory)][string]$Cartella)
}
```

### 2. Prendere solo le foto, in ordine di data
cosa: Si filtra per estensione, in minuscolo, e si ordina per data: così il contatore segue il tempo.

```powershell
Get-ChildItem -LiteralPath $Cartella -File |
    Where-Object { $Estensioni -contains $_.Extension.ToLower() } |
    Sort-Object LastWriteTime, Name
```

### 3. Costruire il nuovo nome
cosa: Una hashtable conta le foto di ogni giorno; l’operatore `-f` riempie il numero con gli zeri.

```powershell
$giorno = $_.LastWriteTime.ToString('yyyy-MM-dd')
$contatori[$giorno] = 1 + [int]$contatori[$giorno]
$nuovo = '{0}_{1:000}{2}' -f $giorno, $contatori[$giorno], $_.Extension.ToLower()
```

### 4. Rinominare solo se serve
cosa: `ShouldProcess` restituisce `false` con `-WhatIf` e stampa che cosa farebbe. Si salta anche il nome già corretto.

```powershell
if ($_.Name -ne $nuovo -and $PSCmdlet.ShouldProcess($_.Name, "Rinomina in $nuovo")) {
    Rename-Item -LiteralPath $_.FullName -NewName $nuovo
}
```

### Completo

```powershell
function Rename-FotoPerData {
    [CmdletBinding(SupportsShouldProcess)]
    param(
        [Parameter(Mandatory)][string]$Cartella,
        [string[]]$Estensioni = @('.jpg', '.jpeg', '.png')
    )
    $contatori = @{}
    Get-ChildItem -LiteralPath $Cartella -File |
        Where-Object { $Estensioni -contains $_.Extension.ToLower() } |
        Sort-Object LastWriteTime, Name |
        ForEach-Object {
            $giorno = $_.LastWriteTime.ToString('yyyy-MM-dd')
            $contatori[$giorno] = 1 + [int]$contatori[$giorno]
            $nuovo = '{0}_{1:000}{2}' -f $giorno, $contatori[$giorno], $_.Extension.ToLower()
            if ($_.Name -ne $nuovo -and $PSCmdlet.ShouldProcess($_.Name, "Rinomina in $nuovo")) {
                Rename-Item -LiteralPath $_.FullName -NewName $nuovo
            }
        }
}

# prova: cinque foto con date di modifica diverse
$cartella = Join-Path (Get-Location) 'Foto'
New-Item -ItemType Directory -Path $cartella | Out-Null
$foto = [ordered]@{
    'IMG_0007.JPG' = '2027-05-03 10:15'
    'IMG_0008.JPG' = '2027-05-03 18:40'
    'IMG_0009.png' = '2027-05-04 09:00'
    'scansione.jpeg' = '2027-05-04 11:30'
    'appunti.txt' = '2027-05-04 12:00'
}
foreach ($nome in $foto.Keys) {
    $percorso = Join-Path $cartella $nome
    Set-Content -LiteralPath $percorso -Value 'x'
    (Get-Item -LiteralPath $percorso).LastWriteTime = [datetime]$foto[$nome]
}

[cultureinfo]::CurrentUICulture = 'en-US'   # messaggi di -WhatIf in inglese, uguali ovunque
Write-Output '--- prova con -WhatIf ---'
Rename-FotoPerData -Cartella $cartella -WhatIf
Write-Output '--- rinomina vera ---'
Rename-FotoPerData -Cartella $cartella
(Get-ChildItem -LiteralPath $cartella -File | Sort-Object Name).Name -join ', '
```

```uscita
--- prova con -WhatIf ---
What if: Performing the operation "Rinomina in 2027-05-03_001.jpg" on target "IMG_0007.JPG".
What if: Performing the operation "Rinomina in 2027-05-03_002.jpg" on target "IMG_0008.JPG".
What if: Performing the operation "Rinomina in 2027-05-04_001.png" on target "IMG_0009.png".
What if: Performing the operation "Rinomina in 2027-05-04_002.jpeg" on target "scansione.jpeg".
--- rinomina vera ---
2027-05-03_001.jpg, 2027-05-03_002.jpg, 2027-05-04_001.png, 2027-05-04_002.jpeg, appunti.txt
```

## PowerShell: svuotare Download dai file vecchi {#auto-ps-pulisci-download}
tipo: ricetta
cosa: Elimina i file più vecchi di 30 giorni da una cartella e dalle sue sottocartelle, saltando i download non finiti. Con `-WhatIf` mostra solo cosa farebbe.
cerca: download pulizia file vecchi 30 giorni Remove-Item WhatIf LastWriteTime Exclude cartella
livello: medio
vedi: ps.elimina-vecchi, ps.whatif, bash.ricetta-file-vecchi

### 1. Calcolare il limite
cosa: `Get-Date` meno i giorni dà la data di soglia: i file modificati prima sono candidati.

```powershell
$limite = (Get-Date).AddDays(-$Giorni)
```

### 2. Escludere i download in corso
cosa: `-Exclude` salta i file temporanei dei browser, che potrebbero essere ancora in scrittura.

```powershell
Get-ChildItem -LiteralPath $base -File -Recurse -Exclude '*.part', '*.crdownload' |
    Where-Object { $_.LastWriteTime -lt $limite }
```

### 3. Chiedere il permesso prima di eliminare
cosa: Con `ShouldProcess` ogni eliminazione rispetta `-WhatIf`; il nome mostrato è relativo alla cartella.

```powershell
$relativo = [IO.Path]::GetRelativePath($base, $file.FullName).Replace('\', '/')
if ($PSCmdlet.ShouldProcess($relativo, 'Eliminare')) { Remove-Item -LiteralPath $file.FullName }
```

### 4. Riassumere
cosa: Una riga finale dice quanti file sono stati davvero eliminati e quanti erano i candidati.

```powershell
"Eliminati: $eliminati su $(@($vecchi).Count) candidati"
```

### 5. Provare sempre prima
cosa: Il primo lancio va fatto con `-WhatIf`; solo se l’elenco ti convince lo rilanci senza.

```powershell
Remove-FileVecchi -Cartella "$HOME/Downloads" -WhatIf
```

### Completo

```powershell
function Remove-FileVecchi {
    [CmdletBinding(SupportsShouldProcess)]
    param(
        [Parameter(Mandatory)][string]$Cartella,
        [int]$Giorni = 30,
        [string[]]$Escludi = @('*.part', '*.crdownload')
    )
    $limite = (Get-Date).AddDays(-$Giorni)
    $base = (Resolve-Path -LiteralPath $Cartella).Path
    $vecchi = Get-ChildItem -LiteralPath $base -File -Recurse -Exclude $Escludi |
        Where-Object { $_.LastWriteTime -lt $limite } |
        Sort-Object FullName
    $eliminati = 0
    foreach ($file in $vecchi) {
        $relativo = [IO.Path]::GetRelativePath($base, $file.FullName).Replace('\', '/')
        if ($PSCmdlet.ShouldProcess($relativo, 'Eliminare')) {
            Remove-Item -LiteralPath $file.FullName
            $eliminati++
        }
    }
    "Eliminati: $eliminati su $(@($vecchi).Count) candidati"
}

function Show-Elenco([string]$Base) {
    Get-ChildItem -LiteralPath $Base -File -Recurse |
        Sort-Object FullName |
        ForEach-Object { '  ' + [IO.Path]::GetRelativePath($Base, $_.FullName).Replace('\', '/') }
}

# prova: file con età diverse
$cartella = Join-Path (Get-Location) 'Download'
New-Item -ItemType Directory -Path (Join-Path $cartella 'vecchi') -Force | Out-Null
$eta = [ordered]@{
    'fattura.pdf' = 90; 'installer.zip' = 40; 'vecchi/bozza.txt' = 31
    'scarico.part' = 60; 'foto.jpg' = 2; 'appunti.txt' = 10
}
foreach ($nome in $eta.Keys) {
    $percorso = Join-Path $cartella $nome
    Set-Content -LiteralPath $percorso -Value 'x'
    (Get-Item -LiteralPath $percorso).LastWriteTime = (Get-Date).AddDays(-$eta[$nome])
}

[cultureinfo]::CurrentUICulture = 'en-US'   # messaggi di -WhatIf in inglese, uguali ovunque
Write-Output '--- prova con -WhatIf ---'
Remove-FileVecchi -Cartella $cartella -WhatIf
Write-Output '--- eliminazione vera ---'
Remove-FileVecchi -Cartella $cartella
Write-Output 'Rimasti:'
Show-Elenco $cartella
```

```uscita
--- prova con -WhatIf ---
What if: Performing the operation "Eliminare" on target "fattura.pdf".
What if: Performing the operation "Eliminare" on target "installer.zip".
What if: Performing the operation "Eliminare" on target "vecchi/bozza.txt".
Eliminati: 0 su 3 candidati
--- eliminazione vera ---
Eliminati: 3 su 3 candidati
Rimasti:
  appunti.txt
  foto.jpg
  scarico.part
```

## Python: riassumere una cartella con argparse {#auto-python-argparse-cartella}
tipo: ricetta
cosa: Un programma da riga di comando con argomenti e opzioni, che conta i file di una cartella per estensione e stampa una tabella oppure JSON.
cerca: argparse riga di comando cartella estensioni pathlib rglob opzioni argomenti json riepilogo
livello: medio
vedi: py.avvio-argv, py.avvio-esci

### 1. Dichiarare gli argomenti
cosa: `type=Path` converte subito il testo in un percorso; `action="store_true"` crea un’opzione che vale `True` se presente.

```python
parser = argparse.ArgumentParser(description="Riepilogo dei file di una cartella.")
parser.add_argument("cartella", type=Path)
parser.add_argument("-r", "--ricorsivo", action="store_true")
parser.add_argument("-e", "--estensione", action="append", default=[])
```

### 2. Controllare i valori
cosa: `parser.error` stampa l’uso del programma ed esce con codice 2: è il modo standard di rifiutare un argomento.

```python
if not args.cartella.is_dir():
    parser.error(f"{args.cartella} non è una cartella")
```

### 3. Scorrere i file
cosa: `rglob("*")` entra nelle sottocartelle, `iterdir()` no; `suffix` dà l’estensione, `stat().st_size` la dimensione.

```python
percorsi = args.cartella.rglob("*") if args.ricorsivo else args.cartella.iterdir()
```

### 4. Accumulare per estensione
cosa: Un dizionario con valore predefinito tiene il conteggio e i byte; si ordina per dimensione decrescente.

```python
conteggi = defaultdict(lambda: [0, 0])
conteggi[estensione][0] += 1
conteggi[estensione][1] += dimensione
```

### 5. Scrivere tabella o JSON
cosa: Le f-string con larghezza (`:<12`, `:>6`) allineano le colonne; con `--json` si stampa un oggetto adatto ad altri programmi.

```python
print(f"{estensione:<12}{n:>6}{byte:>10}")
```

### Completo

```python
import argparse
import json
import tempfile
from collections import defaultdict
from pathlib import Path


def leggi_argomenti(argv=None):
    parser = argparse.ArgumentParser(description="Riepilogo dei file di una cartella.")
    parser.add_argument("cartella", type=Path, help="cartella da esaminare")
    parser.add_argument("-r", "--ricorsivo", action="store_true", help="entra nelle sottocartelle")
    parser.add_argument("-e", "--estensione", action="append", default=[], help="solo questa estensione (ripetibile)")
    parser.add_argument("--min-byte", type=int, default=0, help="ignora i file più piccoli")
    parser.add_argument("--json", action="store_true", help="scrive il risultato in JSON")
    args = parser.parse_args(argv)
    if not args.cartella.is_dir():
        parser.error(f"{args.cartella} non è una cartella")
    args.estensione = {e if e.startswith(".") else f".{e}" for e in args.estensione}
    return args


def riepilogo(args):
    percorsi = args.cartella.rglob("*") if args.ricorsivo else args.cartella.iterdir()
    conteggi = defaultdict(lambda: [0, 0])
    for percorso in percorsi:
        if not percorso.is_file():
            continue
        dimensione = percorso.stat().st_size
        estensione = percorso.suffix.lower() or "(nessuna)"
        if args.estensione and estensione not in args.estensione:
            continue
        if dimensione < args.min_byte:
            continue
        conteggi[estensione][0] += 1
        conteggi[estensione][1] += dimensione
    return dict(sorted(conteggi.items(), key=lambda voce: voce[1][1], reverse=True))


def stampa(risultato, come_json):
    totale_file = sum(n for n, _ in risultato.values())
    totale_byte = sum(byte for _, byte in risultato.values())
    if come_json:
        per_estensione = {e: {"file": n, "byte": b} for e, (n, b) in risultato.items()}
        print(json.dumps({"file": totale_file, "byte": totale_byte, "per_estensione": per_estensione}))
        return
    print(f"{'estensione':<12}{'file':>6}{'byte':>10}")
    for estensione, (n, byte) in risultato.items():
        print(f"{estensione:<12}{n:>6}{byte:>10}")
    print(f"{'totale':<12}{totale_file:>6}{totale_byte:>10}")


def main(argv=None):
    args = leggi_argomenti(argv)
    stampa(riepilogo(args), args.json)


# prova: una cartella con file di dimensioni note
with tempfile.TemporaryDirectory() as temp:
    radice = Path(temp)
    (radice / "sotto").mkdir()
    for nome, byte in [("anna.txt", 120), ("marco.txt", 80), ("foto.jpg", 5000),
                       ("nota.md", 40), ("LEGGIMI", 10), ("sotto/dati.csv", 300)]:
        (radice / nome).write_bytes(b"x" * byte)
    main([str(radice)])
    print()
    main([str(radice), "-r", "-e", "txt", "-e", ".csv"])
    print()
    main([str(radice), "-r", "--min-byte", "100", "--json"])
```

```uscita
estensione    file      byte
.jpg             1      5000
.txt             2       200
.md              1        40
(nessuna)        1        10
totale           5      5250

estensione    file      byte
.csv             1       300
.txt             2       200
totale           3       500

{"file": 3, "byte": 5420, "per_estensione": {".jpg": {"file": 1, "byte": 5000}, ".csv": {"file": 1, "byte": 300}, ".txt": {"file": 1, "byte": 120}}}
```

## Node: controllare i link di un file Markdown {#auto-node-controlla-link}
tipo: ricetta
cosa: Estrae i link `[testo](indirizzo)` da un file Markdown e controlla che i file locali esistano e che gli indirizzi web siano scritti bene. Il controllo online è facoltativo.
cerca: markdown link rotti matchAll URL access verifica collegamenti riga fetch HEAD
livello: medio
vedi: node.file-esiste, node.file-leggi, regex.estrai-link

### 1. Trovare i link con una regex
cosa: `matchAll` restituisce ogni corrispondenza con la sua posizione, da cui si ricava il numero di riga.

```js
const RE_LINK = /\[([^\]]*)\]\(([^)\s]+)\)/g
const riga = testo.slice(0, m.index).split('\n').length
```

### 2. Dividere i link in tipi
cosa: Un’ancora non si controlla, un indirizzo web si valida, un percorso va cercato sul disco.

```js
if (indirizzo.startsWith('#')) return 'ancora'
if (/^https?:/i.test(indirizzo)) return 'web'
if (/^[a-z][a-z0-9+.-]*:/i.test(indirizzo)) return 'altro'
return 'file'
```

### 3. Controllare un file locale
cosa: Si tolgono `#ancora` e `?query`, si decodifica `%20` e si cerca il file rispetto alla cartella del documento.

```js
const pulito = decodeURIComponent(indirizzo.split('#')[0].split('?')[0])
await access(path.resolve(cartella, pulito))
```

### 4. Validare un indirizzo web
cosa: `new URL` solleva un errore se l’indirizzo non è valido: così si scoprono i refusi senza usare la rete.

```js
try { new URL(indirizzo) } catch { return 'indirizzo non valido' }
```

### 5. Il controllo online, solo se richiesto
cosa: Una richiesta `HEAD` con un tempo massimo dice se la pagina risponde. Non va lanciata di default: dipende dalla rete.

```js
const risposta = await fetch(indirizzo, { method: 'HEAD', signal: AbortSignal.timeout(5000) })
return risposta.ok
```

### Completo

```js
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const RE_LINK = /\[([^\]]*)\]\(([^)\s]+)\)/g

function estraiLink(testo) {
  return [...testo.matchAll(RE_LINK)].map((m) => ({
    testo: m[1],
    indirizzo: m[2],
    riga: testo.slice(0, m.index).split('\n').length,
  }))
}

function classifica(indirizzo) {
  if (indirizzo.startsWith('#')) return 'ancora'
  if (/^https?:/i.test(indirizzo)) return 'web'
  if (/^[a-z][a-z0-9+.-]*:/i.test(indirizzo)) return 'altro'
  return 'file'
}

async function esiste(percorso) {
  try {
    await access(percorso)
    return true
  } catch {
    return false
  }
}

async function controllaLink(link, cartella) {
  const tipo = classifica(link.indirizzo)
  if (tipo === 'file') {
    const pulito = decodeURIComponent(link.indirizzo.split('#')[0].split('?')[0])
    return (await esiste(path.resolve(cartella, pulito))) ? null : 'file non trovato'
  }
  if (tipo === 'web') {
    try {
      new URL(link.indirizzo)
    } catch {
      return 'indirizzo non valido'
    }
  }
  return null
}

async function rispondeOnline(indirizzo) {
  const risposta = await fetch(indirizzo, { method: 'HEAD', signal: AbortSignal.timeout(5000) })
  return risposta.ok
}

// prova: un file Markdown con link buoni e link rotti
const cartella = path.join(process.cwd(), 'guida')
await mkdir(path.join(cartella, 'immagini'), { recursive: true })
await writeFile(path.join(cartella, 'immagini', 'logo.png'), '')
await writeFile(path.join(cartella, 'guida.md'), [
  '# Guida',
  'Vedi il [logo](immagini/logo.png) e il [manuale](manuale.pdf).',
  'Il sito: [rubrica](https://example.com/rubrica) oppure [errore](https://).',
  'Scrivici: [posta](mailto:anna@example.com). Torna [su](#guida).',
].join('\n'))

const testo = await readFile(path.join(cartella, 'guida.md'), 'utf8')
let rotti = 0
for (const link of estraiLink(testo)) {
  const problema = await controllaLink(link, cartella)
  if (problema) rotti++
  const esito = problema ? 'ROTTO' : 'ok'
  const nota = problema ? ` (${problema})` : ''
  console.log(`riga ${link.riga}  ${esito.padEnd(5)}  ${classifica(link.indirizzo).padEnd(6)}  ${link.indirizzo}${nota}`)
}
console.log(`${rotti} link da correggere`)

if (process.argv.includes('--online')) console.log(await rispondeOnline('https://example.com'))
await rm(cartella, { recursive: true, force: true })
```

```uscita
riga 2  ok     file    immagini/logo.png
riga 2  ROTTO  file    manuale.pdf (file non trovato)
riga 3  ok     web     https://example.com/rubrica
riga 3  ROTTO  web     https:// (indirizzo non valido)
riga 4  ok     altro   mailto:anna@example.com
riga 4  ok     ancora  #guida
2 link da correggere
```

## Git: hook pre-commit che blocca i console.log {#auto-git-pre-commit-console-log}
tipo: ricetta
cosa: Un hook `pre-commit` guarda le righe aggiunte in staging e rifiuta il commit se contengono `console.log`. Il resto del codice, anche vecchio, non viene toccato.
cerca: hook pre-commit git hooks console.log blocca commit staging diff cached hooksPath no-verify
livello: medio
vedi: git.diff-staged, git.commit

### 1. Dove stanno gli hook
cosa: Git esegue `.git/hooks/pre-commit` prima di ogni commit: se esce con un codice diverso da 0, il commit è annullato.

```text
.git/hooks/pre-commit
```

### 2. Leggere solo le righe aggiunte
cosa: `git diff --cached -U0` mostra le modifiche in staging senza contesto; le righe nuove iniziano con `+`.

```bash
git diff --cached -U0 --diff-filter=ACM -- '*.js' '*.ts' | grep -E '^\+[^+].*console\.log\('
```

### 3. Bloccare con un messaggio chiaro
cosa: Il messaggio va sull’errore standard e dice come uscire dall’impasse.

```bash
echo "Commit bloccato: togli i console.log o usa git commit --no-verify." >&2
exit 1
```

### 4. Rendere l’hook eseguibile
cosa: Su Linux e macOS serve il permesso di esecuzione; senza, Git ignora l’hook.

```bash
chmod +x .git/hooks/pre-commit
```

### 5. Condividerlo con la squadra
cosa: `.git/hooks` non viene versionata. Metti gli hook in una cartella del progetto e dì a Git di usarla.

```bash
git config core.hooksPath .githooks
```

### Completo

```bash
set -u
git init -q -b main progetto
cd progetto
git config user.name "Anna Bianchi"
git config user.email "anna@example.com"
git config core.autocrlf false

cat > .git/hooks/pre-commit <<'FINE'
#!/bin/sh
# Rifiuta il commit se le righe aggiunte contengono console.log
aggiunte=$(git diff --cached -U0 --diff-filter=ACM -- '*.js' '*.ts' | grep -E '^\+[^+].*console\.log\(' || true)
if [ -n "$aggiunte" ]; then
  echo "Commit bloccato: righe con console.log in staging:" >&2
  echo "$aggiunte" >&2
  exit 1
fi
FINE
chmod +x .git/hooks/pre-commit

printf 'function somma(a, b) {\n  console.log(a, b)\n  return a + b\n}\n' > somma.js
git add somma.js
if git commit -q -m "Aggiunge somma"; then
  echo "commit riuscito"
else
  echo "primo tentativo rifiutato"
fi

printf 'function somma(a, b) {\n  return a + b\n}\n' > somma.js
git add somma.js
git commit -q -m "Aggiunge somma"
echo "secondo tentativo riuscito"
git log --format=%s
```

```uscita
Commit bloccato: righe con console.log in staging:
+  console.log(a, b)
primo tentativo rifiutato
secondo tentativo riuscito
Aggiunge somma
```

## Bash: script pronto per cron e pianificazione {#auto-pianifica-compito}
tipo: ricetta
cosa: Uno script che si può pianificare senza sorprese: scrive un log con data, impedisce due esecuzioni insieme e restituisce un codice di uscita. Cron e Utilità di pianificazione lo lanciano.
cerca: cron crontab schtasks Register-ScheduledTask pianificare lock log trap sovrapposizione orario
livello: avanzato
vedi: bash.trap, bash.mkdir, ps.registro-log

### 1. Scrivere nel log con data e ora
cosa: Ogni riga porta l’orario: un compito pianificato gira senza nessuno che guardi, il log è l’unica traccia.

```bash
registra() { printf '%s %s\n' "$(date '+%F %T')" "$*" >> "$registro"; }
```

### 2. Evitare due esecuzioni insieme
cosa: `mkdir` fallisce se la cartella esiste ed è atomico: serve da lucchetto senza programmi extra.

```bash
if ! mkdir "$blocco" 2>/dev/null; then
  registra "saltato: esecuzione precedente ancora in corso"
  exit 0
fi
```

### 3. Togliere sempre il lucchetto
cosa: `trap … EXIT` pulisce anche se lo script si ferma per un errore.

```bash
trap 'rmdir "$blocco"' EXIT
```

### 4. Pianificare con cron (Linux e macOS)
cosa: Cinque campi: minuto, ora, giorno, mese, giorno della settimana. Il reindirizzamento cattura anche gli errori. Si aggiunge con `crontab -e`.

```bash
# ogni giorno alle 02:30
30 2 * * * /home/anna/compito.sh >> /home/anna/cron.log 2>&1
```

### 5. Pianificare su Windows
cosa: Con PowerShell si registra un’attività giornaliera; in alternativa `schtasks` da riga di comando.

```powershell
$azione = New-ScheduledTaskAction -Execute 'pwsh.exe' -Argument '-NoProfile -File C:\script\compito.ps1'
$quando = New-ScheduledTaskTrigger -Daily -At 2:30
Register-ScheduledTask -TaskName 'Compito notturno' -Action $azione -Trigger $quando
```

### Completo

```bash
#!/usr/bin/env bash
registro="$PWD/compito.log"
blocco="$PWD/compito.lock"

registra() {
  printf '%s %s\n' "${ORA_FINTA:-$(date '+%F %T')}" "$*" >> "$registro"
}

esegui_compito() (
  if ! mkdir "$blocco" 2>/dev/null; then
    registra "saltato: esecuzione precedente ancora in corso"
    return 0
  fi
  trap 'rmdir "$blocco"' EXIT
  registra "inizio"
  "$@"
  codice=$?
  registra "fine (codice $codice)"
  return "$codice"
)

lavoro() { echo "elaboro la rubrica" > /dev/null; }

# prova: ora finta per avere un log sempre uguale
export ORA_FINTA="2027-05-03 02:30:00"
esegui_compito lavoro
echo "prima esecuzione, esito $?"

mkdir "$blocco"   # simula un’esecuzione ancora in corso
esegui_compito lavoro
echo "seconda esecuzione, esito $?"
rmdir "$blocco"

esegui_compito false
echo "terza esecuzione con compito che fallisce, esito $?"
echo "--- compito.log ---"
cat "$registro"
```

```uscita
prima esecuzione, esito 0
seconda esecuzione, esito 0
terza esecuzione con compito che fallisce, esito 1
--- compito.log ---
2027-05-03 02:30:00 inizio
2027-05-03 02:30:00 fine (codice 0)
2027-05-03 02:30:00 saltato: esecuzione precedente ancora in corso
2027-05-03 02:30:00 inizio
2027-05-03 02:30:00 fine (codice 1)
```

## Bash: riepilogo di un file di log {#auto-bash-riepilogo-log}
tipo: ricetta
cosa: Conta le righe per livello, gli errori per ora e i messaggi di errore più frequenti di un log con `awk`, `sort` e `uniq`, e mostra l’ultimo errore.
cerca: log awk sort uniq grep errori livello ora frequenti analisi ERROR WARN
livello: medio
vedi: bash.awk-gruppo, bash.uniq-c, bash.grep

### 1. Il formato del log
cosa: Data, ora, livello e messaggio separati da spazi: `awk` ne fa campi `$1`, `$2`, `$3`, e il resto è il messaggio.

```text
2027-05-03 10:15:02 ERROR pagamento rifiutato
```

### 2. Contare per livello
cosa: Un array associativo di `awk` conta le righe per livello; `sort` fissa l’ordine di uscita.

```bash
awk '{ n[$3]++ } END { for (l in n) printf "%-6s %d\n", l, n[l] }' app.log | sort
```

### 3. Errori per ora
cosa: `substr($2, 1, 2)` prende le ore; `sort | uniq -c` le conta.

```bash
awk '$3 == "ERROR" { print substr($2, 1, 2) }' app.log | sort | uniq -c
```

### 4. Messaggi più frequenti
cosa: Si azzerano i primi tre campi per tenere solo il messaggio, poi si conta e si ordina in senso decrescente.

```bash
awk '$3 == "ERROR" { $1 = $2 = $3 = ""; sub(/^ +/, ""); c[$0]++ } END { for (m in c) print c[m], m }' app.log | sort -rn
```

### 5. L’ultimo errore
cosa: `grep` seleziona gli errori e `tail -n 1` tiene l’ultimo.

```bash
grep ' ERROR ' app.log | tail -n 1
```

### Completo

```bash
cat > app.log <<'FINE'
2027-05-03 09:58:11 INFO avvio servizio
2027-05-03 10:15:02 ERROR pagamento rifiutato
2027-05-03 10:15:40 WARN risposta lenta (1800 ms)
2027-05-03 10:42:19 ERROR database non raggiungibile
2027-05-03 11:03:55 INFO utente anna@example.com connesso
2027-05-03 11:20:07 ERROR pagamento rifiutato
2027-05-03 11:59:59 WARN risposta lenta (2400 ms)
FINE

echo "== righe per livello =="
awk '{ n[$3]++ } END { for (l in n) printf "%-6s %d\n", l, n[l] }' app.log | sort

echo "== errori per ora =="
awk '$3 == "ERROR" { print substr($2, 1, 2) }' app.log | sort | uniq -c |
  awk '{ printf "ore %s: %d\n", $2, $1 }'

echo "== messaggi di errore più frequenti =="
awk '$3 == "ERROR" { $1 = $2 = $3 = ""; sub(/^ +/, ""); c[$0]++ }
     END { for (m in c) print c[m], m }' app.log | sort -rn

echo "== ultimo errore =="
grep ' ERROR ' app.log | tail -n 1
```

```uscita
== righe per livello ==
ERROR  3
INFO   2
WARN   2
== errori per ora ==
ore 10: 2
ore 11: 1
== messaggi di errore più frequenti ==
2 pagamento rifiutato
1 database non raggiungibile
== ultimo errore ==
2027-05-03 11:20:07 ERROR pagamento rifiutato
```

## Python: ordinare i file di una cartella per tipo {#auto-python-ordina-per-estensione}
tipo: ricetta
cosa: Sposta i file in sottocartelle per categoria (immagini, documenti, archivi, altro), evita di sovrascrivere i nomi uguali e ha una modalità di prova che non sposta niente.
cerca: ordinare file estensione sottocartelle shutil move pathlib dry run categorie riordinare cartella
livello: medio
vedi: bash.ricetta-smista-estensione, node.file-rename, ricette.file-organizza-data

### 1. Associare le estensioni alle categorie
cosa: Un dizionario è la regola in un posto solo; quello che non c’è finisce in «altro».

```python
CATEGORIE = {".jpg": "immagini", ".png": "immagini", ".pdf": "documenti", ".zip": "archivi"}
categoria = CATEGORIE.get(percorso.suffix.lower(), "altro")
```

### 2. Non sovrascrivere
cosa: Se il nome esiste già, si aggiunge `_1`, `_2`… prima dell’estensione.

```python
while candidato.exists():
    candidato = cartella / f"{stem}_{contatore}{suffisso}"
    contatore += 1
```

### 3. Spostare con shutil
cosa: `shutil.move` funziona anche tra dischi diversi; la cartella di destinazione si crea al momento.

```python
cartella_categoria.mkdir(exist_ok=True)
shutil.move(str(percorso), str(destinazione))
```

### 4. La modalità di prova
cosa: Con `prova=True` si costruisce l’elenco delle azioni ma non si sposta niente: lo stesso elenco serve per il controllo e per il lavoro vero.

```python
azioni.append(f"{percorso.name} -> {categoria}/{destinazione.name}")
if not prova:
    shutil.move(str(percorso), str(destinazione))
```

### Completo

```python
import shutil
import tempfile
from pathlib import Path

CATEGORIE = {
    ".jpg": "immagini", ".jpeg": "immagini", ".png": "immagini",
    ".pdf": "documenti", ".txt": "documenti", ".docx": "documenti",
    ".zip": "archivi",
}


def destinazione_libera(cartella: Path, nome: str) -> Path:
    candidato = cartella / nome
    stem, suffisso = Path(nome).stem, Path(nome).suffix
    contatore = 1
    while candidato.exists():
        candidato = cartella / f"{stem}_{contatore}{suffisso}"
        contatore += 1
    return candidato


def ordina(cartella: Path, prova: bool = True) -> list[str]:
    azioni = []
    for percorso in sorted(cartella.iterdir(), key=lambda p: p.name):
        if not percorso.is_file():
            continue
        categoria = CATEGORIE.get(percorso.suffix.lower(), "altro")
        cartella_categoria = cartella / categoria
        destinazione = destinazione_libera(cartella_categoria, percorso.name)
        azioni.append(f"{percorso.name} -> {categoria}/{destinazione.name}")
        if not prova:
            cartella_categoria.mkdir(exist_ok=True)
            shutil.move(str(percorso), str(destinazione))
    return azioni


def mostra(cartella: Path) -> None:
    file = [p.relative_to(cartella).as_posix() for p in cartella.rglob("*") if p.is_file()]
    for nome in sorted(file):
        print(" ", nome)


with tempfile.TemporaryDirectory() as temp:
    radice = Path(temp)
    (radice / "immagini").mkdir()
    (radice / "immagini" / "foto.jpg").write_text("già presente")
    for nome in ["foto.jpg", "logo.PNG", "scheda.pdf", "note.txt", "backup.zip", "LEGGIMI"]:
        (radice / nome).write_text(nome)

    print("Prova (non sposta niente):")
    for azione in ordina(radice, prova=True):
        print(" ", azione)

    ordina(radice, prova=False)
    print("Dopo lo spostamento:")
    mostra(radice)
```

```uscita
Prova (non sposta niente):
  LEGGIMI -> altro/LEGGIMI
  backup.zip -> archivi/backup.zip
  foto.jpg -> immagini/foto_1.jpg
  logo.PNG -> immagini/logo.PNG
  note.txt -> documenti/note.txt
  scheda.pdf -> documenti/scheda.pdf
Dopo lo spostamento:
  altro/LEGGIMI
  archivi/backup.zip
  documenti/note.txt
  documenti/scheda.pdf
  immagini/foto.jpg
  immagini/foto_1.jpg
  immagini/logo.PNG
```

## Node: convertire un CSV in JSON con le opzioni {#auto-node-csv-json}
tipo: ricetta
cosa: Un piccolo strumento da riga di comando che legge un CSV con qualsiasi separatore, sceglie le colonne e stampa o salva JSON. Le opzioni si leggono con `util.parseArgs`.
cerca: csv json parseArgs util opzioni separatore colonne riga comando convertire
livello: medio
vedi: node.csv-leggi, node.argomenti-cli, node.argv

### 1. Dichiarare le opzioni
cosa: `parseArgs` è integrato in Node: ogni opzione ha tipo, forma breve e valore predefinito.

```js
const { values, positionals } = parseArgs({
  args: argv,
  allowPositionals: true,
  options: {
    separatore: { type: 'string', short: 's', default: ',' },
    colonne: { type: 'string', short: 'c' },
    compatto: { type: 'boolean', short: 'k' },
    uscita: { type: 'string', short: 'o' },
  },
})
```

### 2. Dividere una riga rispettando le virgolette
cosa: Un campo tra virgolette può contenere il separatore: si scorre carattere per carattere e si ricorda se si è dentro.

```js
if (c === '"') traVirgolette = !traVirgolette
else if (c === separatore && !traVirgolette) { campi.push(corrente); corrente = '' }
else corrente += c
```

### 3. Costruire gli oggetti
cosa: La prima riga dà i nomi delle colonne; ogni riga diventa un oggetto con quei nomi.

```js
Object.fromEntries(campi.map((valore, i) => [colonne[i], valore]))
```

### 4. Scegliere le colonne
cosa: Con `--colonne nome,citta` si tengono solo quei campi, nell’ordine dato.

```js
const scelte = values.colonne?.split(',')
const risultato = scelte ? righe.map((r) => Object.fromEntries(scelte.map((c) => [c, r[c]]))) : righe
```

### 5. Stampare o salvare
cosa: `JSON.stringify` con rientro 0 produce una riga sola; con 2 un testo leggibile.

```js
const json = JSON.stringify(risultato, null, values.compatto ? 0 : 2)
```

### Completo

```js
import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

function dividiRiga(riga, separatore) {
  const campi = []
  let corrente = ''
  let traVirgolette = false
  for (let i = 0; i < riga.length; i++) {
    const c = riga[i]
    if (c === '"') {
      if (traVirgolette && riga[i + 1] === '"') {
        corrente += '"'
        i++
      } else {
        traVirgolette = !traVirgolette
      }
    } else if (c === separatore && !traVirgolette) {
      campi.push(corrente)
      corrente = ''
    } else {
      corrente += c
    }
  }
  campi.push(corrente)
  return campi
}

function csvInOggetti(testo, separatore) {
  const [intestazione, ...righe] = testo.trim().split(/\r?\n/)
  const colonne = dividiRiga(intestazione, separatore)
  return righe
    .filter(Boolean)
    .map((riga) => Object.fromEntries(dividiRiga(riga, separatore).map((valore, i) => [colonne[i], valore])))
}

async function principale(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      separatore: { type: 'string', short: 's', default: ',' },
      colonne: { type: 'string', short: 'c' },
      compatto: { type: 'boolean', short: 'k' },
      uscita: { type: 'string', short: 'o' },
    },
  })
  if (positionals.length !== 1) throw new Error('uso: csv2json [opzioni] file.csv')
  const righe = csvInOggetti(await readFile(positionals[0], 'utf8'), values.separatore)
  const scelte = values.colonne?.split(',')
  const risultato = scelte ? righe.map((r) => Object.fromEntries(scelte.map((c) => [c, r[c]]))) : righe
  const json = JSON.stringify(risultato, null, values.compatto ? 0 : 2)
  if (values.uscita) {
    await writeFile(values.uscita, `${json}\n`)
    console.log(`scritte ${risultato.length} righe in ${values.uscita}`)
  } else {
    console.log(json)
  }
}

// prova
await writeFile('contatti.csv', [
  'nome;cognome;email;citta',
  'Anna;Bianchi;anna@example.com;Roma',
  'Marco;Conti;marco@example.com;Milano',
  '"Giulia";"Amato";giulia@example.com;"Torino; centro"',
].join('\n'))

await principale(['contatti.csv', '-s', ';', '-c', 'nome,citta', '--compatto'])
await principale(['contatti.csv', '--separatore', ';', '--uscita', 'contatti.json'])
const salvati = JSON.parse(await readFile('contatti.json', 'utf8'))
console.log(salvati[2].nome, salvati[2].citta)

try {
  await principale(['--sconosciuta', 'contatti.csv'])
} catch (errore) {
  console.log('errore:', errore.code)
}
```

```uscita
[{"nome":"Anna","citta":"Roma"},{"nome":"Marco","citta":"Milano"},{"nome":"Giulia","citta":"Torino; centro"}]
scritte 3 righe in contatti.json
Giulia Torino; centro
errore: ERR_PARSE_ARGS_UNKNOWN_OPTION
```

## PowerShell: archiviare i log vecchi in uno zip {#auto-ps-archivia-log}
tipo: ricetta
cosa: Comprime in uno zip i file di log più vecchi di N giorni e li elimina solo dopo aver controllato che l’archivio contenga tutti i file.
cerca: zip compress archive log vecchi ZipFile OpenRead archiviare verificare eliminare Compress-Archive
livello: avanzato
vedi: ps.compress-archive, ps.elenca-zip, ps.elimina-vecchi

### 1. Scegliere i file da archiviare
cosa: Si prendono i `.log` modificati prima della data limite, in ordine di nome.

```powershell
$limite = (Get-Date).AddDays(-$Giorni)
$vecchi = Get-ChildItem -LiteralPath $Cartella -Filter '*.log' -File |
    Where-Object { $_.LastWriteTime -lt $limite } | Sort-Object Name
```

### 2. Comprimere
cosa: `Compress-Archive` accetta un elenco di percorsi; `-Force` sostituisce uno zip dello stesso nome.

```powershell
Compress-Archive -LiteralPath $vecchi.FullName -DestinationPath $zip -Force
```

### 3. Controllare l’archivio
cosa: Si apre lo zip in lettura e si confrontano i nomi: eliminare senza controllare è il modo di perdere i dati.

```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archivio = [IO.Compression.ZipFile]::OpenRead($zip)
$dentro = $archivio.Entries.Name
$archivio.Dispose()
```

### 4. Eliminare solo se tutto torna
cosa: Se manca anche un solo file, lo script si ferma e lascia gli originali.

```powershell
if (@($vecchi.Name | Where-Object { $_ -notin $dentro }).Count -eq 0) {
    $vecchi | Remove-Item
}
```

### Completo

```powershell
function Compress-LogVecchi {
    [CmdletBinding(SupportsShouldProcess)]
    param(
        [Parameter(Mandatory)][string]$Cartella,
        [Parameter(Mandatory)][string]$Zip,
        [int]$Giorni = 7
    )
    $limite = (Get-Date).AddDays(-$Giorni)
    $vecchi = @(Get-ChildItem -LiteralPath $Cartella -Filter '*.log' -File |
        Where-Object { $_.LastWriteTime -lt $limite } | Sort-Object Name)
    if ($vecchi.Count -eq 0) { return 'Niente da archiviare' }

    Compress-Archive -LiteralPath $vecchi.FullName -DestinationPath $Zip -Force

    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archivio = [IO.Compression.ZipFile]::OpenRead($Zip)
    $dentro = @($archivio.Entries.Name)
    $archivio.Dispose()

    $mancanti = @($vecchi.Name | Where-Object { $_ -notin $dentro })
    if ($mancanti.Count -gt 0) { throw "Nello zip mancano: $($mancanti -join ', ')" }

    foreach ($file in $vecchi) {
        if ($PSCmdlet.ShouldProcess($file.Name, 'Eliminare dopo archiviazione')) { Remove-Item -LiteralPath $file.FullName }
    }
    "Archiviati $($vecchi.Count) file: $($dentro -join ', ')"
}

# prova: quattro log, due vecchi
$cartella = Join-Path (Get-Location) 'log'
New-Item -ItemType Directory -Path $cartella | Out-Null
$eta = [ordered]@{ 'app-01.log' = 30; 'app-02.log' = 12; 'app-03.log' = 3; 'errori.log' = 1 }
foreach ($nome in $eta.Keys) {
    $percorso = Join-Path $cartella $nome
    Set-Content -LiteralPath $percorso -Value "riga di $nome"
    (Get-Item -LiteralPath $percorso).LastWriteTime = (Get-Date).AddDays(-$eta[$nome])
}

$zip = Join-Path (Get-Location) 'archivio.zip'
Compress-LogVecchi -Cartella $cartella -Zip $zip -Giorni 7
'Rimasti: ' + ((Get-ChildItem -LiteralPath $cartella -File | Sort-Object Name).Name -join ', ')
Compress-LogVecchi -Cartella $cartella -Zip $zip -Giorni 7
```

```uscita
Archiviati 2 file: app-01.log, app-02.log
Rimasti: app-03.log, errori.log
Niente da archiviare
```

## Bash: ritentare un comando con attesa crescente {#auto-bash-ritenta}
tipo: ricetta
cosa: Una funzione che rilancia un comando che a volte fallisce, raddoppiando l’attesa a ogni tentativo, e si arrende dopo un numero massimo di prove.
cerca: retry riprovare backoff attesa esponenziale tentativi fallisce sleep rete instabile funzione
livello: medio
vedi: bash.sleep, bash.funzione, ps.riprova, js.retry-attesa, ricette.api-client-retry

### 1. Parametri della funzione
cosa: Il primo argomento è il numero massimo di tentativi; il resto è il comando da lanciare, con i suoi argomenti.

```bash
ritenta() {
  local massimo=$1 attesa=${ATTESA_BASE:-1} tentativo=1
  shift
}
```

### 2. Lanciare il comando e leggere l’esito
cosa: Se il comando riesce si esce subito con 0; altrimenti si ricorda il codice di uscita.

```bash
if "$@"; then
  return 0
fi
```

### 3. Aspettare di più a ogni giro
cosa: L’attesa raddoppia: 1, 2, 4, 8 secondi. Così un servizio in difficoltà non viene martellato.

```bash
sleep "$attesa"
attesa=$(( attesa * 2 ))
```

### 4. Arrendersi
cosa: Dopo l’ultimo tentativo la funzione restituisce 1, così lo script chiamante può decidere cosa fare.

```bash
echo "rinuncio dopo $massimo tentativi" >&2
return 1
```

### Completo

```bash
ritenta() {
  local massimo=$1 attesa=${ATTESA_BASE:-1} tentativo=1
  shift
  while true; do
    if "$@"; then
      echo "tentativo $tentativo di $massimo: riuscito"
      return 0
    fi
    if (( tentativo >= massimo )); then
      echo "tentativo $tentativo di $massimo: fallito, rinuncio"
      return 1
    fi
    echo "tentativo $tentativo di $massimo: fallito, riprovo tra ${attesa}s"
    sleep "$attesa"
    attesa=$(( attesa * 2 ))
    tentativo=$(( tentativo + 1 ))
  done
}

# prova: in prova non si aspetta davvero
export ATTESA_BASE=0

# un comando che riesce solo al terzo tentativo
instabile() {
  local n
  n=$(cat contatore.txt 2>/dev/null || echo 0)
  echo $(( n + 1 )) > contatore.txt
  (( n + 1 >= 3 ))
}

ritenta 5 instabile
echo "esito: $?"

ritenta 3 false
echo "esito: $?"
```

```uscita
tentativo 1 di 5: fallito, riprovo tra 0s
tentativo 2 di 5: fallito, riprovo tra 0s
tentativo 3 di 5: riuscito
esito: 0
tentativo 1 di 3: fallito, riprovo tra 0s
tentativo 2 di 3: fallito, riprovo tra 0s
tentativo 3 di 3: fallito, rinuncio
esito: 1
```
