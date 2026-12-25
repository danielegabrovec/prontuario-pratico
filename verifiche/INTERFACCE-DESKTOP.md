# Undicesimo ciclo · Scorte desktop

Registro locale del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Sorgenti](../moduli/laboratori-gui.zip) · [Indice](../strumenti/laboratori-gui/INDICE.html) · [Guida](../strumenti/laboratori-gui/LEGGIMI.md) · [Configurazioni](../strumenti/laboratori-gui/AVVIO.md) · [Risultati](gui.json)

## Percorso di lettura

Apri **Scorte desktop** dalla home. Affianca due tecnologie e scegli una delle sette operazioni. I menu mantengono le scelte nell’indirizzo. Le 105 schede delle viste e le 28 di modello, processo e archivio rimandano alle righe dei sorgenti. Per ciascuna è registrata la prova del progetto corrispondente. 127 frammenti hanno esito di esecuzione e 6 di sola compilazione. Le tre schede introduttive preesistenti di egui, iced e WinUI conservano il livello documentale.

![Selezione della riga in Tkinter e PySide6](schermate/gui-confronto.png)

Il percorso [Esplora i 24 gesti](../manuale.html#confronta/gui.prova.10) mostra gli stati registrati dopo comandi veri su SQLite. Il lettore riproduce risultati, spiegazioni e collegamenti al codice, senza modificare dati o eseguire processi nativi. Per intervenire sulla bozza usa i progetti estratti. Le righe si modificano dal modulo collegato alla selezione. Non sono previste la creazione e la cancellazione dalla finestra. Per queste operazioni vedi [Dati avanzati](DATI-AVANZATI.md).

[Bozza rifiutata](schermate/gui-traccia.png) · [Dal codice a SQLite](schermate/gui-base.png) · [Salvataggio a 390 px](schermate/gui-mobile.png) · [PySide6 Widgets](schermate/gui-widgets.png) · [QML](schermate/gui-qml.png) · [Electron](schermate/gui-electron.png)

## Architettura e prove

Ho riutilizzato i quattro servizi del decimo ciclo e il relativo schema per HTTP. In modalità autonoma la tabella locale scorte_gui ha vita separata. Il modello Python è comune a tutte le viste, anche quelle compilate. Il motore separa le regole pure dalla sessione e dai due adattatori. Le viste Python lo richiamano da un thread. Le altre trasmettono una bozza JSON a un processo locale. La chiave temporanea HTTP rimane fuori dallo stato della vista. Questa scelta consente di confrontare le interfacce con lo stesso dominio e richiede Python sul computer di esecuzione.

Per l’archivio locale il codice e la versione vengono controllati insieme nell’UPDATE. Con HTTP il token passa in If-Match e la risposta 412 lascia la bozza disponibile. Le viste mantengono separati il filtro in modifica e quello applicato. Un salvataggio confermato seguito da un errore di rilettura mostra un esito parziale. Il laboratorio usa dati sintetici e API su loopback.

| Ambiente | Verifica locale | Limite |
|---|---|---|
| Tkinter | 24 operazioni su controlli ttk con Treeview e file UI condiviso | Finestra nascosta, interprete limitato ai componenti usati |
| PySide6 Widgets e QML | Due sequenze su SQLite e due su ciascuno dei quattro servizi. Controlli reali, acquisizioni fuori schermo | Rendering software, nessuna prova con tecnologie assistive native |
| C++ Qt Widgets e Quick | Build CMake e 24 passaggi ciascuna con QProcess | Piattaforma Qt fuori schermo |
| WPF, Avalonia, WinUI 3 | Build e comandi del modello con controlli XAML o AXAML. Binding bidirezionale provato nelle prime due, lettura nella terza | Dispatcher WPF, Avalonia Headless e finestra WinUI non attivata |
| MAUI | Compilazione Windows e 24 passaggi sulla pagina reale in memoria | Dispatcher di prova. Restano finestra nativa e dispositivi mobili |
| GPUI | Clic simulati sui rettangoli dei controlli, modello reale | Input testuale elementare, niente IME o appunti, nessun controllo GPU |
| Slint | Backend di test, pulsanti individuati per etichetta, callback per avvio e selezione | Esecuzione sincrona nel test, ritorno asincrono compilato |
| egui e iced | Layout egui con ricezione dal thread. Messaggi e vista iced con risposta del processo | Nessuna finestra nativa, Task di iced compilato |
| Tauri | 24 operazioni DOM in WebView2 nascosta con profilo temporaneo | Nessun installer firmato |
| Electron | 24 operazioni, Ctrl+S, Esc, due finestre sullo stesso file, conflitto, rilettura e riapertura con un altro profilo | Windows x64, nessuna certificazione su altri sistemi |

Per FastAPI, Node, ASP.NET Core e Axum, nuovo file SQLite, porta e chiave temporanei per ogni servizio. Il test esegue il modello e le due varianti PySide6. Gli altri abbinamenti fra interfaccia e backend non sono stati ripetuti. Il decimo ciclo riporta separatamente le prove sui sette motori. La prova dello ZIP ricontrolla tre viste Python, il ripristino dopo la scrittura, l’integrità di un file di esercizio diverso e il limite delle pagine su risposte simulate di 1.000 e 1.001 righe.

## Collaudo del lettore

Il pacchetto contiene 16.670 voci, 1.386 argomenti, 135 cataloghi e 19 aree. Verificati 901 collegamenti da esempi ad API, senza destinazioni assenti, ID duplicati o perdite rispetto al riferimento 1.1. I sei moduli locali aggiunti da rustdoc indicizzano 9.990 righe tra egui, eframe, iced, iced_widget, iced_core e Tauri. Sono 111 moduli su 65 cataloghi per 963.967 righe complessive incluse firme alternative e versioni diverse.

Sul file estratto, confronto esatto dei 133 frammenti con i sorgenti scaricati, 24 stati con collegamento alla relativa regola, focus dei menu, cinque larghezze da 320 a 1.360 px, ritorno al riferimento API per cinque esempi, filtri dell’indice autonomo e confronto dei byte del download. Esito positivo senza accessi remoti. Verificati anche i percorsi dei laboratori precedenti. L’ultima modifica riguarda le spiegazioni della traccia, ricontrollata sullo ZIP finale. Sito statico su porta temporanea locale, 19/19 controlli fra desktop e telefono. L’HTML e il progetto desktop estratti coincidono con le copie preparate per il sito.

La prima prova ha rilevato una regressione su “C++ Qt6” e una mediana dell’indice di 3.051 ms a CPU rallentata. Ho aggiunto i nomi di ricerca alla scheda di avvio QML e ridotto le liste temporanee per gli esempi a blocco singolo. Sui medesimi dati la serializzazione dell’indice preparato prima e dopo l’ottimizzazione ha dato lo stesso SHA-256. Otto costruzioni in Node con il processo già avviato hanno dato mediane di 237,5 e 184 ms. Si tratta di una misura locale con cache e riscaldamento del processo.

Nella build finale Edge ha superato 104 controlli su 104, inclusi tastiera, contrasto nelle pagine campione, persistenza e modalità offline. La suite Node ha superato 93 test su 93 senza esclusioni. Le 744 domande, incluse 20 nuove, hanno trovato la scheda richiesta nel 100% dei casi fra i primi cinque risultati e nel 99,2% fra i primi tre. Media 23,7 ms, massimo 232,6 ms. Gli obiettivi sono almeno il 95% nei primi cinque e una media sotto 60 ms.

## Tempi

Edge senza finestra a 1.360 × 840. Sulla mediana di tre aperture il primo disegno è avvenuto a 323 ms e l’indice è stato pronto a 633 ms. Con CPU rallentata di quattro volte i valori sono stati 1.603 e 2.799 ms. Soglie rispettivamente 600 e 1.500 ms su CPU normale e 3.000 ms per entrambe le misure rallentate. In una seconda serie di sette aperture in una pagina riutilizzata le mediane erano 280 e 562 ms, con p95 di 438 e 922 ms. Su sette osservazioni il p95 coincide con il massimo.

Misure indipendenti sul progetto estratto dopo le altre prove. Ricerca di “pen”, 40 ripetizioni per il filtro puro e la lettura SQLite, 20 per il processo con JSON, accesso SQLite e filtro. Tempi in ms, esclusi il disegno e la rete.

| Righe | Filtro mediana / p95 | SQLite mediana / p95 | Processo mediana / p95 |
|---|---|---|---|
| 3 | 0,007 / 0,007 | 0,481 / 0,628 | 111,792 / 229,460 |
| 1.000 | 1,584 / 2,293 | 1,601 / 2,082 | 121,196 / 474,454 |

L’avvio del processo a ogni comando pesa più del filtro. In una prova contemporanea ai test del lettore il p95 complessivo era arrivato a 803,715 ms su tre righe. Le viste eseguono il lavoro fuori dal thread grafico e attendono una conferma esplicita per la ricerca. Per richieste a ogni tasto occorrerebbe misurare un processo persistente.

## Ripetere le verifiche

Compila le viste come indicato in AVVIO.md. Per la prova dell’intero insieme prepara anche Dati avanzati, Playwright, Edge, Qt nel PATH e la toolchain Rust. Usa SCORTE_PYTHON per un interprete con PySide6 e Tcl/Tk. Se la destinazione Cargo del servizio non è quella predefinita, imposta SCORTE_API_TARGET alla relativa radice. Il riferimento locale è Windows x64, Python 3.13, Node 24, Qt C++ 6.12.0, PySide6 6.12.1, SDK .NET 10 e 11, Rust 1.100.1, GPUI 0.3.0, Slint 1.19.1, iced 0.14.0, egui 0.38.1 e Tauri 2.13.1. I file bloccati dei progetti indicano le dipendenze precise.

Dalla radice del libro in PowerShell esegui le operazioni seguenti. I risultati registrati sono vincolati all’impronta dei file del progetto esclusi i Markdown. Ricompila prima di ripetere il collaudo dopo una modifica dei sorgenti.

```powershell
$env:PP_BROWSER='msedge'
$env:SCORTE_PYTHON=(Get-Command python.exe).Source
$env:QT_QUICK_CONTROLS_STYLE='Basic'
$env:QT_QPA_FONTDIR='C:/Windows/Fonts'
node strumenti/gui/collaudo.mjs
python -B strumenti/gui/sequenza.py --verifica
node strumenti/controlla.mjs --severo
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
python -B strumenti/gui/estratto.py
node strumenti/prova-gui-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Passa come ultimo argomento a prova-gui-browser.mjs la cartella di estrazione stampata da pacchetto.py per controllare l’anteprima estratta. Per rigenerare gli indici Rust imposta CARGO_TARGET_DIR sul percorso assoluto di tmp/rust-target. Nella cartella strumenti/laboratori-gui/rust esegui `cargo doc --no-deps --locked -p egui -p eframe -p iced -p iced_widget -p iced_core -p tauri`, poi dalla radice del libro `python -B strumenti/gui/indici.py`.

## Consegna

Anteprima locale. Rimangono 40 cataloghi introduttivi. Fra i prossimi interventi figurano Django, Flask, Spring e Laravel, con i relativi esempi di persistenza e connessione. Restano aperti il censimento di stabili e LTS, le licenze di redistribuzione, le verifiche native e il collaudo complessivo della 2.0. Il riferimento Git resta 951b313. Nessun aggiornamento esterno, commit o pubblicazione in questo ciclo.

## SHA-256

- Manuale `02a8637d84d08a64023584cd448f63eb9bf3a2c8f6460ff9af0e1baeafb3cd75`
- Progetto `a926df3d67031090b3371225f0fd403bcb56c8d0e25fdfda5355e6a592d93d76`
- Anteprima offline `684d1eab19d96b4ba561190812d741787e1e2725c4ef3805e31bcba16378e51d`
