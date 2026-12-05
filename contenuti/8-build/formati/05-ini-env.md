---
argomento: ini-env
titolo: File INI e .env
intro: Le configurazioni più semplici: sezioni con coppie chiave=valore e variabili d’ambiente in un file.
---

## File INI con sezioni {#ini-sezioni}
sintassi: [sezione]\nchiave = valore
cosa: Un file INI raggruppa coppie `chiave = valore` in sezioni, ognuna aperta da un nome tra quadre. Non ha tipi: ogni valore è un testo che sta al programma interpretare.
cerca: ini sezioni configurazione chiave valore quadre windows config file impostazioni
livello: base
prova: doc
vedi: formati.ini-commenti, formati.ini-python

Non esiste uno standard unico: la gestione di commenti, virgolette e duplicati cambia da un lettore all’altro.

```ini
[server]
host = localhost
porta = 8080

[database]
nome = rubrica
```

## Commenti in un file INI {#ini-commenti}
sintassi: ; commento · # commento
cosa: Il punto e virgola apre un commento fino a fine riga. Molti lettori accettano anche il cancelletto, ma non tutti: per sicurezza il commento sta su una riga a sé.
cerca: ini commento punto e virgola cancelletto annotazione riga config commentare
livello: base
prova: doc
vedi: formati.ini-sezioni

Un commento dopo un valore, sulla stessa riga, in alcuni lettori diventa parte del valore.

```ini
; impostazioni dell'app
[app]
nome = Rubrica
# anche questo è un commento per molti lettori
lingua = it
```

## Leggere un INI in Python con configparser {#ini-python}
sintassi: config.read_string(testo) · config['sezione']['chiave']
cosa: `configparser` è nella libreria standard e legge i file INI in una struttura simile a un dizionario. I valori sono testo: `getint`, `getfloat` e `getboolean` li convertono.
cerca: python configparser ini leggere read read_string getint sezioni config libreria standard
livello: base
prova: esegui
vedi: formati.ini-sezioni

Per un file usa `config.read('file.ini')`: ignora senza errori i file che non esistono.

```python
import configparser

testo = """
[server]
host = localhost
porta = 8080
"""
config = configparser.ConfigParser()
config.read_string(testo)
print(config['server']['host'], config.getint('server', 'porta') + 1)
```

```uscita
localhost 8081
```

## Un file .env di variabili {#env-variabili}
sintassi: NOME=valore
cosa: Un file `.env` contiene una variabile per riga, nella forma `NOME=valore`. Serve per tenere fuori dal codice le impostazioni che cambiano da un ambiente all’altro.
cerca: env dotenv variabili ambiente file configurazione segreti chiavi api database url
livello: base
prova: doc
vedi: formati.env-virgolette, formati.env-gitignore

Il nome della variabile è in maiuscolo per convenzione. Non ci sono tipi: ogni valore è testo.

```text
PORTA=8080
DATABASE_URL=postgres://utente:segreto@localhost:5432/rubrica
MODALITA=sviluppo
```

## Virgolette e commenti in .env {#env-virgolette}
sintassi: NOME="testo con spazi" # commento
cosa: Le virgolette tengono insieme un valore con spazi o con il cancelletto. Una riga che inizia con `#` è un commento. Una variabile senza valore, come `VUOTA=`, vale stringa vuota.
cerca: env virgolette commento spazi multilinea vuota dotenv sintassi valori cancelletto
livello: medio
prova: doc
vedi: formati.env-variabili

Le regole esatte cambiano fra i lettori: controlla quelle del tuo, per esempio con valori su più righe.

```text
# impostazioni locali
SALUTO="ciao a tutti"
SENZA_SPAZI=ciao
VUOTA=
```

## Caricare un .env con --env-file {#env-node-flag}
sintassi: node --env-file=.env app.js
cosa: Node legge le variabili del file e le mette in `process.env` prima di avviare il programma, senza librerie esterne. Si può ripetere l’opzione per più file; i successivi prevalgono.
cerca: node env-file opzione riga di comando variabili ambiente process.env dotenv avvio
livello: base
prova: esegui
vedi: formati.env-loadenvfile

Il flag va prima del nome dello script. Un file mancante dà errore: usa `--env-file-if-exists` per ignorarlo.

```text prepara
file: .env
PORTA=8080
SALUTO="ciao a tutti"
```

```bash
node --env-file=.env -p "process.env.SALUTO + ' ' + process.env.PORTA"
```

```uscita
ciao a tutti 8080
```

## Caricare un .env dal codice con loadEnvFile {#env-loadenvfile}
sintassi: process.loadEnvFile(percorso)
cosa: `process.loadEnvFile` legge il file nel momento in cui lo chiami e aggiunge le variabili a `process.env`. Senza argomento usa `.env` nella cartella corrente.
cerca: node loadenvfile process.env dotenv caricare codice variabili ambiente file numero stringa
livello: avanzato
prova: esegui
da: Node 20.12
vedi: formati.env-node-flag

I valori sono sempre stringhe: converti le porte e i numeri con `Number`. Le variabili già presenti nell’ambiente non vengono sovrascritte.

```text prepara
file: .env
PORTA=8080
```

```js
process.loadEnvFile('.env')
console.log(process.env.PORTA, Number(process.env.PORTA) + 1)
```

```uscita
8080 8081
```

## Tenere .env fuori da Git {#env-gitignore}
sintassi: .env nel file .gitignore
cosa: Un `.env` contiene password e chiavi: non va mai nel repository. Si aggiunge a `.gitignore` e si versiona un `.env.example` con gli stessi nomi e valori finti.
cerca: gitignore env example segreti password chiavi repository git sicurezza non committare
livello: base
prova: doc
vedi: formati.env-variabili

Se un segreto è già finito in un commit, cambia la chiave: cancellare il file non risolve.

```text
# .gitignore
.env
.env.local
```
