---
argomento: mongosh
titolo: La shell mongosh
intro: Collegarsi, scegliere il database, guardare cosa c’è dentro e uscire.
---

## Connettersi con mongosh {#mongosh-connetti}
sintassi: mongosh "stringa-di-connessione"
cosa: Apre la shell collegata al server indicato dalla stringa di connessione; senza argomenti si collega a `mongodb://127.0.0.1:27017`.
cerca: connessione connection string uri localhost atlas srv terminale avvio shell
concetto: sql.connetti
livello: base
prova: fermo
vedi: mongo.mongod-avvia, mongo.use-database

Se il database è nella stringa, mongosh parte già su quel database. Per Atlas la stringa comincia con `mongodb+srv://`.

```bash
mongosh "mongodb://localhost:27017/rubrica"
```

## Avviare il server in locale {#mongod-avvia}
sintassi: mongod --dbpath cartella
cosa: Avvia il server MongoDB sulla porta 27017 e tiene i file dei dati nella cartella indicata, che deve già esistere.
cerca: server demone daemon servizio avviare dbpath porta 27017 installazione
livello: base
prova: fermo

Lascia il terminale aperto: il server resta in esecuzione finché non lo fermi con Ctrl+C. Se MongoDB è installato come servizio, parte da solo.

```bash
mkdir dati
mongod --dbpath ./dati
```

## Elencare i database {#show-dbs}
sintassi: show dbs
cosa: Mostra i database del server con la loro dimensione; quelli ancora vuoti non compaiono.
cerca: show databases elenco database lista server admin local config
concetto: sql.elenca-database
livello: base
vedi: mongo.crea-database

Di solito vedi `admin`, `config` e `local`: sono database di sistema.

```mongo
show dbs
```

## Scegliere il database {#use-database}
sintassi: use nomeDatabase
cosa: Imposta il database corrente: da quel momento `db` si riferisce a lui. Il database non viene creato finché non ci scrivi qualcosa.
cerca: usare cambiare selezionare database corrente db switch
concetto: sql.usa-database
livello: base

`db` da solo stampa il nome del database corrente.

```mongo
use rubrica
db
```

```uscita
switched to db rubrica
rubrica
```

## Elencare le collezioni {#show-collections}
sintassi: show collections
cosa: Elenca le collezioni del database corrente. Dal codice lo stesso elenco lo dà `db.getCollectionNames()`.
cerca: show tables elenco collezioni lista getCollectionNames
concetto: sql.elenca-tabelle
livello: base

```mongo
use rubrica
show collections
const nomi = db.getCollectionNames()
```

## Chiedere aiuto su una collezione {#help-collezione}
sintassi: db.collezione.help()
cosa: Stampa l’elenco dei metodi disponibili sulla collezione, con una breve descrizione. `db.help()` fa lo stesso per il database.
cerca: aiuto help metodi comandi documentazione elenco funzioni shell
livello: base

```mongo
db.contatti.help()
db.help()
```

## Eseguire uno script {#mongosh-script}
sintassi: mongosh stringaDiConnessione --file script.js
cosa: Esegue un file JavaScript con i comandi di mongosh e poi esce. Con `--eval` esegui invece una sola espressione scritta nella riga di comando.
cerca: file script eseguire eval batch automatizzare riga di comando non interattivo
livello: medio
prova: fermo

Dentro lo script non valgono `use` e `show`: usa `db.getSiblingDB('rubrica')` o la stringa di connessione con il database.

```bash
mongosh "mongodb://localhost/rubrica" --file carica.js
mongosh "mongodb://localhost/rubrica" --eval "db.contatti.countDocuments()"
```

## Cambiare quanti documenti mostra mongosh {#display-batch-size}
sintassi: config.set('displayBatchSize', numero)
cosa: `find` mostra 20 documenti per volta e poi propone `it`; questa opzione cambia il numero. Il valore resta salvato per le sessioni successive.
cerca: it iterare cursore pagina config impostazioni mongoshrc batch lista lunga
livello: medio

Per eseguire comandi a ogni avvio scrivili in `.mongoshrc.js` nella tua cartella personale; `--norc` lo salta.

```mongo
config.set('displayBatchSize', 50)
config.get('displayBatchSize')
```

## Uscire da mongosh {#mongosh-esci}
sintassi: exit
cosa: Chiude la shell e torna al terminale. Funzionano anche `quit()` e la scorciatoia Ctrl+D.
cerca: uscire chiudere quit terminare sessione ctrl d
livello: base

```mongo
exit
```
