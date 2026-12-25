# Scorte desktop

Apri INDICE.html per filtrare e copiare i frammenti anche senza Internet. Ogni scheda rimanda al file completo. Per eseguire il codice estrai il progetto in una cartella scrivibile. Gli eseguibili e le dipendenze esterne vanno preparati una volta, come indicato in AVVIO.md. Le istruzioni sono per PowerShell in Windows x64.

## Primo giro

Installa Python 3.13 con Tcl/Tk. Apri PowerShell nella cartella che contiene avvia.py. Esegui i tre comandi uno per volta.

```powershell
python -B prove/modello.py
python avvia.py tkinter --prova
python avvia.py tkinter
```

Il primo controlla le regole e il salvataggio in un file temporaneo. Il secondo esegue 24 operazioni e si chiude. Il terzo apre la finestra interattiva. Con un archivio nuovo compaiono Quaderno, Penna e Gomma. Il totale vale 12,40 euro. Sono prodotti fittizi.

1. Scrivi PEN nella ricerca e conferma con Cerca. Restano due penne da 1,20 euro, per 2,40 euro in tutto.
2. Scrivi -3 in Pezzi e premi Salva. La bozza resta visibile e il totale non cambia. Successivo richiede di risolvere la modifica.
3. Premi Annulla. Imposta tre pezzi e prezzo 1.50, poi Salva. Il valore della selezione diventa 4,50 euro. Con Tutti vedi 14,50 euro.
4. Chiudi e riapri la finestra. Seleziona Penna e controlla i tre pezzi. Ripristina due pezzi a 1,20 euro per rifare il primo giro.
5. Con due finestre aperte sullo stesso articolo salva 8 pezzi sulla prima, poi 9 sulla seconda senza rileggerlo. La seconda conserva la bozza 9 e segnala il conflitto. Rileggi scarta la bozza e mostra 8. Annulla recupera solo la copia conosciuta.

Il file persistente predefinito è `.atlante-scorte/inventario.sqlite` nella cartella personale. Per creare un nuovo esercizio scegli un altro percorso prima dell’avvio. Esempio per PowerShell.

```powershell
$env:SCORTE_FILE = Join-Path $env:TEMP ("scorte-" + [guid]::NewGuid() + ".sqlite")
python avvia.py tkinter
```

## Come orientarsi

- `viste` contiene il layout Qt Designer, riusato con un adattatore limitato per Tkinter, e la vista Qt Quick. `python` e `cpp` collegano i controlli ai comandi.
- `dotnet` contiene un modello comune e quattro viste. `rust` separa i tipi di messaggio dalle applicazioni. `web` contiene la vista HTML, CSS e TypeScript utilizzata da Electron e Tauri.
- `motore/dominio.py` filtra, calcola in centesimi e valida. `motore/sessione.py` decide come trattare una bozza e gli errori. `motore/archivio.py` apre SQLite o invia HTTP su loopback.
- Le viste Python eseguono il modello su un thread di lavoro. Le altre inviano JSON a Python tramite un processo separato. Tutte usano Python anche se l’interfaccia è scritta in un altro linguaggio.
- `prove/casi.json` descrive ingressi e risultati previsti. `RISULTATI.json` registra gli esiti locali sulla versione distribuita. `ALGORITMI.md` collega le schede ai file. L’icona del progetto è inclusa solo per costruire la finestra Tauri.

La tabella si modifica selezionando una riga e correggendo il modulo associato. Per creare o eliminare articoli tramite API consulta Dati avanzati. Per mille righe o più valuta paginazione sul server, elenchi virtualizzati e un servizio persistente. Questo esempio rilegge l’elenco, trasferisce lo stato e privilegia l’ispezione del singolo comando.
