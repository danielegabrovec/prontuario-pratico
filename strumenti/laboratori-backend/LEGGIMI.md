# Inventario · un client web e quattro backend

Apri INDICE.html per filtrare e copiare i frammenti offline. Apri AVVIO.md per preparare Django, Flask, Spring Boot o Laravel. Per la prima prova basta uno dei quattro. Il programma usa Node per il ponte HTTP e Python per creare e verificare lo schema SQLite, anche quando il servizio è Java o PHP. Tutte le istruzioni sono per PowerShell nella cartella estratta che contiene avvia.mjs.

## Primo giro da una cartella nuova

Con Python 3.13 e Node 24, prepara l’ambiente di Django. Per il primo ripristino delle dipendenze serve rete o una cache locale.

```powershell
python -m venv .venv-stabile
.\.venv-stabile\Scripts\python.exe -m pip install -r python/stabile.txt
node prove.mjs django
node avvia.mjs django
```

Il primo test deve mostrare 43 richieste OK. L’ultimo comando crea un archivio temporaneo e stampa il percorso del file e l’indirizzo locale da aprire nel browser. Lascia la console aperta mentre usi il gestionale. Premi Ctrl+C per chiudere. Il percorso dell’archivio cambia a ogni nuovo avvio, salvo scelta esplicita di una cartella in AVVIO.md.

1. All’apertura vedi Quaderno, Penna e Gomma. Apri **Scambio HTTP** per osservare metodi, percorsi e stati. Vengono mostrate le ultime dieci richieste, con la più recente in alto.
2. Scrivi PEN e premi Invio. Il servizio restituisce Penna con codice 2. Seleziona **Simile**, scrivi pena e premi Cerca. Si accetta una sola modifica fra i due nomi.
3. Premi **Nuovo**. Inserisci il codice 4, il nome Caffè 50%_, tre pezzi e il prezzo 1,20. Premi Salva e controlla la risposta 201. Riprova con lo stesso codice e verifica il conflitto 409. Annulla la bozza con Rileggi.
4. Cerca caffe per prefisso e poi 50%_ con Contiene. Entrambe le ricerche trovano il codice 4. Il confronto tratta percentuale e trattino basso come caratteri normali. Con il minimo di quattro pezzi il prodotto non compare.
5. Crea anche i codici 5 e 6. La pagina contiene cinque prodotti. Con Successiva trovi il sesto senza duplicare il quinto. Ogni richiesta chiede una riga in più per rilevare la presenza di un’altra pagina.
6. Apri due schede con lo stesso indirizzo locale. Seleziona Quaderno in entrambe, scrivi otto pezzi nella prima e salva. Scrivi nove nella seconda e salva. Ricevi 412 e la seconda finestra conserva il valore 9. Rileggi e conferma lo scarto della bozza per vedere 8.
7. Seleziona il codice 4, premi Elimina e annulla. Verifica che la riga resti. Ripeti e conferma. La risposta 204 non contiene un corpo JSON.

## Cosa seguire nel codice

- **Vista**. web/index.html dichiara controlli e moduli, web/stile.css gestisce l’impaginazione e web/app.js conserva bozza, filtro, cursore ed ETag.
- **Ponte**. web/ponte.mjs serve solo i tre file del client e inoltra le rotte previste. La chiave temporanea è aggiunta da Node. Il browser non la riceve.
- **Applicazione**. I servizi Python condividono regole.py ma usano rispettivamente Django ORM e SQLAlchemy. Spring Boot usa Spring MVC e JdbcTemplate con parametri. Laravel usa il kernel HTTP, un middleware e modelli Eloquent.
- **Archivio**. comune/schema/01-base.sql crea le tabelle e i dati sintetici. 02-versioni.sql aggiunge versione, vincoli e indice FTS5. Lo script Python esegue entrambi in ordine. La ricerca di questo laboratorio usa filtri numerici sul database e confronto testuale nel servizio. Per il punteggio BM25 consulta Dati avanzati.
- **Prove**. comune/prove/contratto.mjs descrive trenta richieste ripetibili. prove.mjs aggiunge tredici controlli per variante e una scrittura concorrente quando avvii almeno due servizi. RISULTATI.json registra le prove del pacchetto. ALGORITMI.md elenca file e intervalli di righe.

Questo progetto è per dati sintetici su una macchina di esercizio. La chiave identifica il client locale davanti al backend. Non fornisce account, autorizzazioni per ruolo, gestione utenti o una configurazione di produzione. Non pubblicare né esporre il ponte. Il processo locale è accessibile agli altri programmi sul computer.
