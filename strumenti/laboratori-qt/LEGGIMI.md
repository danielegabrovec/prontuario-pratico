# Magazzino · C++20, Qt 6 e Python

Estrai tutto in una cartella nuova. Apri qui PowerShell, accanto a `CMakeLists.txt`. Il file `ESEMPI.md` nello ZIP collega le schede alle righe dei sorgenti. I dati grafici sono una copia in memoria, separata dai test SQL. Chiudendo la finestra perdi le modifiche.

## Primo esperimento

Il campione contiene quattro quaderni da 2,50 €, due penne da 1,20 € e una gomma esaurita. Totale 12,40 €. Digita PEN in alto, premi Apri e verifica che compaia Penna. Sostituisci 2 con 1 in Pezzi e premi Preleva. La lista completa vale ora 11,20 €. Annulla ripristina 12,40 €. Per eliminare apri un prodotto e premi due volte Elimina. Per cambiare idea usa Tutti prima della seconda pressione.

Cerca e Apri usano il filtro del nome. Apri richiede una sola corrispondenza. Il prezzo accetta la virgola con una o due cifre decimali. Il programma conserva al massimo mille prodotti e una sola modifica annullabile. I 40 casi di `prove/casi.json` sono ripetibili con `--verifica`. Un campo vuoto rappresenta una stringa vuota. I controlli assegnano il testo direttamente, poi attivano i pulsanti.

## Python senza compilazione C++

Usa Python 3.13 con un ambiente dedicato. Per seguire un solo percorso installa soltanto il relativo pacchetto. Il primo download richiede rete o ruote già disponibili.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install PySide6==6.12.1 PyQt6==6.12.1
.\.venv\Scripts\python.exe python\magazzino.py
.\.venv\Scripts\python.exe python\magazzino.py --pyqt
```

Chiudi una finestra prima di eseguire il comando successivo. Lo stesso file `viste/Magazzino.ui` viene letto da QUiLoader e da uic.loadUi. Aprilo con Designer, modifica windowTitle e salva senza cambiare gli objectName. Riapri lo script per vedere il nuovo titolo. In `python/banco.py` trovi le regole comuni. Per i test senza schermo imposta `$env:QT_QPA_PLATFORM='offscreen'` in un terminale separato e aggiungi `--verifica` ai due comandi di avvio.

## Kit C++ e CMake

Prova di riferimento Windows x64, Qt 6.12.0 MinGW 13.1, Ninja, CMake 3.24 o successivo. Il progetto richiede almeno Qt 6.8 con Widgets, Quick, Quick Controls, Network, Sql e Test. Adatta i percorsi al tuo kit, senza mescolare compilatori o architetture.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:PATH="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:PATH"
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release "-DCMAKE_PREFIX_PATH=$qt"
cmake --build build -j 4
ctest --test-dir build --output-on-failure
.\build\esercizi.exe esclusivo
.\build\magazzino.exe
.\build\magazzino.exe --qml
```

Attendi quattro prove superate. Il caso esclusivo stampa Quaderno dopo il trasferimento di proprietà. Senza argomenti `esercizi.exe` esegue tutti i 40 casi. `nucleo` contiene funzioni senza grafica. `app/widgets.cpp` usa l’header che uic genera da Designer. `viste/Magazzino.qml` usa il segnale comando. Entrambe le viste chiamano lo slot esegui di `app/banco.cpp`. Ricompila dopo le modifiche a .ui e .qml.

## Database isolati

```powershell
.\build\prova-servizi.exe --driver
.\build\prova-servizi.exe --sqlite
```

SQLite apre un file temporaneo, crea la tabella, annulla un lotto duplicato, prova inserimento, modifica e cancellazione e controlla la giacenza dopo la riapertura. Il totale finale è 4,90 €. Il file è rimosso alla fine del test.

Gli altri motori sono opzionali. Usa soltanto database vuoti e sacrificabili locali con il prefisso labqt_. Lo strumento crea la tabella atlante_qt e lascia le righe di prova. Per PostgreSQL e MySQL imposta ATLANTE_UTENTE e ATLANTE_PASSWORD nella sola sessione di prova. Servono rispettivamente QPSQL con libpq e QMYSQL con libmysql della corretta architettura. Se manca un plugin consulta la [guida ai driver](https://doc.qt.io/qt-6/sql-driver.html). In SQL Server crea un’istanza LocalDB dedicata. QODBC usa il driver 17 e l’autenticazione di Windows. I nomi e le porte qui sono esempi da sostituire.

```powershell
.\build\prova-servizi.exe --server QPSQL labqt_postgres 5432
.\build\prova-servizi.exe --server QMYSQL labqt_mysql 3306
.\build\prova-servizi.exe --server QODBC labqt_locale 0
```

## REST con il laboratorio Rust

Estrai separatamente `laboratori-rust.zip`. Nella sua radice avvia `cargo run --locked -p servizio -- --esempio` con un database di prova nuovo. Nel terminale Qt esegui questi comandi.

```powershell
.\build\prova-servizi.exe --api 8181
.\build\magazzino.exe --api 8181
.\build\magazzino.exe --qml --api 8181
```

Con il campione iniziale il primo comando stampa `3 | 12,40 EUR`. Il client C++ legge GET /prodotti una sola volta. Le modifiche nella finestra restano locali. Arresta il servizio con Ctrl+C. La versione Python usa il campione incorporato.

## Installazione di prova su Windows

```powershell
cmake --install build --prefix pacchetto
windeployqt --release --include-plugins qoffscreen,qsqlite --qmldir viste pacchetto\bin\magazzino.exe pacchetto\bin\prova-servizi.exe
$env:QT_QPA_PLATFORM='offscreen'
$env:QT_QUICK_BACKEND='software'
$env:QT_QUICK_CONTROLS_STYLE='Basic'
.\pacchetto\bin\magazzino.exe --qml --verifica
.\pacchetto\bin\magazzino.exe --verifica
.\pacchetto\bin\prova-servizi.exe --sqlite
```

Esegui le prove anche da un terminale senza le cartelle Qt nel PATH. Passa entrambi gli eseguibili perché solo il secondo usa Qt SQL. L’opzione include-plugins aggiunge anche la piattaforma di prova senza schermo. Chiudi questo terminale dopo il test per tornare alla modalità grafica normale. Controlla separatamente i plugin SQL e le dipendenze dei client. Lo ZIP contiene solo sorgenti e guide. Prima di redistribuire eseguibili o binding verifica licenze e obblighi della tua configurazione.

## Approfondimenti

- [Designer e uic](https://doc.qt.io/qt-6/designer-using-a-ui-file.html)
- [Avvio QML](https://doc.qt.io/qt-6/qqmlapplicationengine.html)
- [Richieste di rete](https://doc.qt.io/qt-6/qnetworkaccessmanager.html)
- [Distribuzione QML con CMake](https://doc.qt.io/qt-6/qt-generate-deploy-qml-app-script.html)
