# Configurazioni e controlli

Usa una cartella breve, per esempio `C:\Lab\laboratori-gui`. Apri PowerShell in quella cartella e controlla `python --version`. Le prove sono state eseguite su Windows x64 con Python 3.13. Segui solo i paragrafi che servono alle viste scelte. Per scaricare dipendenze serve rete o una cache completa. Leggi i manifesti prima di avviare installazioni. Il lettore HTML e l’indice dei sorgenti funzionano senza installare gli SDK.

Per ogni vista di seguito aggiungi `--prova` al comando di avvio per una verifica su file temporaneo, tranne Electron. L’opzione è incompatibile con `--http`. Il modello si prova anche da solo con `python -B prove/modello.py`. Per non scrivere in un archivio personale usa sempre il programma di avvio durante i test.

## Python, Tkinter, PySide6 e QML

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install PySide6==6.12.1
.\.venv\Scripts\python.exe avvia.py tkinter
.\.venv\Scripts\python.exe avvia.py pyside
.\.venv\Scripts\python.exe avvia.py qml
```

Chiudi una finestra per continuare. Tkinter usa solo la libreria standard. Se manca _tkinter verifica l’installazione Tcl/Tk. Per Qt mantieni i plugin forniti da PySide6 separati da quelli del kit C++. Se il backend grafico Qt Quick non parte, prova `$env:QT_QUICK_BACKEND='software'`.

## C++ con Qt Widgets e Qt Quick

Prepara CMake, Ninja, il kit MinGW e Qt con Widgets, Quick e Quick Controls. Adatta i percorsi a quelli installati e usa la stessa toolchain per configurazione e compilazione.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:PATH="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:PATH"
cmake -S cpp -B build -G Ninja -DCMAKE_BUILD_TYPE=Release "-DCMAKE_PREFIX_PATH=$qt"
cmake --build build
python avvia.py qt
python avvia.py quick
```

Chiudi le viste prima di ricompilare scorte.exe. In caso di errore di avvio verifica il percorso di Qt e l’architettura dei binari. Il file .ui viene elaborato da AUTOUIC. La vista Quick carica il QML quando apre la finestra.

## C# e XAML

Installa gli SDK e i runtime .NET 10 e 11. Per WinUI servono anche Windows SDK e gli strumenti di build per Windows App SDK, per MAUI il workload Windows .NET 11. Il riferimento locale usa Avalonia 12.2.2, Windows App SDK 2.7.2 e MAUI 11.0.0. Per provare solo WPF basta compilare Wpf e il suo riferimento Comune.

```powershell
foreach ($nome in 'Wpf','Avalonia','WinUI','Maui','MauiProva') {
  dotnet restore "dotnet/$nome" --locked-mode
  dotnet build "dotnet/$nome" -c Release --no-restore
}
python avvia.py wpf
python avvia.py avalonia
python avvia.py winui
python avvia.py maui
```

Il test WPF usa il dispatcher, Avalonia il backend Headless, WinUI una finestra non attivata. Il test MAUI usa MauiProva con la pagina reale e un dispatcher sincrono di prova. Il progetto Maui costruisce l’app Windows. Non ci sono prove su Android o iOS.

## Rust, GPUI, Slint, egui e iced

Prepara Rust stable con MSVC e il carico di lavoro Desktop C++. Le build di riferimento usano Rust 1.100.1. I comandi Rust partono dalla radice estratta. Se imposti CARGO_TARGET_DIR usa un percorso assoluto. GPUI ha un proprio Cargo.lock perché i suoi vincoli transitivi non coincidono con quelli degli altri progetti.

```powershell
cargo build --locked --manifest-path rust/Cargo.toml -p scorte-egui -p scorte-iced -p scorte-slint
cargo build --locked --manifest-path rust/gpui/Cargo.toml
python avvia.py egui
python avvia.py iced
python avvia.py slint
python avvia.py gpui
```

In GPUI seleziona un campo e digita il valore sostitutivo. Tab passa al successivo, Maiusc+Tab torna indietro, Invio cerca o conferma. La gestione dei tasti è elementare, senza IME o appunti. GPUI usa un renderer di prova con clic simulati, Slint un backend di test e chiamate sincrone, egui calcola il layout senza GPU e iced riceve i messaggi in memoria. Tali prove non certificano la resa nativa. Se il test Slint non trova elementi, usa il profilo debug.

## Electron e Tauri

Node 24.22 e npm 11 per la build della vista, WebView2 e Rust per Tauri su Windows. Electron 45.8.2 e TypeScript 7.1.2 sono fissati nel progetto. Per Tauri il file app.js compilato è già disponibile. Ricompila TypeScript dopo ogni modifica ad app.ts e ricostruisci Tauri per incorporare i file aggiornati.

```powershell
npm --prefix web ci
npm --prefix web run build
python avvia.py electron
cargo build --locked --manifest-path rust/Cargo.toml -p scorte-tauri
python avvia.py tauri
python avvia.py tauri --prova
```

La prova Tauri attiva i pulsanti DOM in WebView2. Per Electron esegui manualmente il giro di LEGGIMI.md o, nel repository completo del Prontuario con Playwright installato, dalla radice del libro usa `node strumenti/gui/electron.mjs`. Lo script controlla anche Ctrl+S, Esc, il conflitto tra due finestre e la riapertura. Le scorciatoie non sono universali nelle altre viste.

## Collegare il backend da zero

Estrai anche `dati-avanzati.zip` accanto a `laboratori-gui`, con i nomi delle cartelle indicati. In `dati-avanzati` prepara l’ambiente Python come indicato dal relativo AVVIO.md. Per la prova singola bastano FastAPI e la vista Tkinter. Da `laboratori-gui` usa una prima console per creare un file di esercizio nuovo, avviare il server e comunicare la porta alla seconda console.

```powershell
Set-Location ../dati-avanzati
$env:ATLANTE_MOTORE='sqlite'
$env:ATLANTE_FILE=Join-Path $env:TEMP ("articoli-"+[guid]::NewGuid()+".sqlite")
$env:ATLANTE_HTTP='58610'
$env:ATLANTE_API_KEY=python -c "import secrets; print(secrets.token_hex(32))"
.\.venv\Scripts\python.exe python/manutenzione.py crea $env:ATLANTE_FILE
# Apri la console del client con le stesse variabili prima di avviare il server.
Start-Process powershell.exe -WorkingDirectory (Resolve-Path ../laboratori-gui)
.\.venv\Scripts\python.exe python/api.py
```

La seconda console eredita automaticamente la chiave e la porta. Quando nella prima compare l’indirizzo del server, esegui nella seconda console il comando qui sotto. Se la porta è occupata, cambia ATLANTE_HTTP prima di aprire la seconda console.

```powershell
python avvia.py tkinter --http
```

Ripeti il primo giro. Alla fine ferma il server con Ctrl+C e chiudi le due console. La modalità HTTP usa `GET /articoli` con cursore e `PUT /articoli/{id}` con If-Match. La risposta 412 indica una versione superata. In caso di timeout rileggi prima di ripetere una scrittura. Il client accetta solo 127.0.0.1 e al massimo mille prodotti. Non esporre questa API di esercizio su Internet.

Per provare insieme FastAPI, Node, ASP.NET Core e Axum, prepara i quattro progetti nella cartella adiacente seguendo AVVIO.md di Dati avanzati. Installa anche PySide6 nell’ambiente del client. Con Cargo nella directory di destinazione predefinita usa `.\.venv\Scripts\python.exe -B prove/backend.py`. Per una destinazione personalizzata imposta SCORTE_API_TARGET alla cartella che contiene debug. La prova genera porta, chiave e file SQLite separati per ciascun servizio. Controlla il modello e le due viste PySide6. Gli altri database sono trattati nel laboratorio Dati avanzati e non sono oggetto di questa prova.
