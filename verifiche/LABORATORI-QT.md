# Sesto ciclo · Magazzino Qt

Registro locale del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Sorgenti Qt](../moduli/laboratori-qt.zip) · [Guida](../strumenti/laboratori-qt/LEGGIMI.md) · [Copertura](copertura.html)

## Percorso verificato

Dalla home apri **Magazzino Qt**. Scegli **Registrare un prelievo** e confronta le quattro versioni. **Gesti e risultato** mostra il percorso. Cerca PEN, premi Apri, imposta un pezzo e premi Preleva. La riga della penna passa da due a un pezzo. Il totale scende da 12,40 a 11,20 euro. Annulla ripristina lo stato iniziale.

Il manuale presenta i sorgenti e i risultati attesi. Per eseguire il codice estrai il progetto. Ogni scheda rimanda alle righe del file controllato e ai comandi di avvio. Il progetto usa Qt Designer con uic, QUiLoader e uic.loadUi per le tre versioni Widgets. La quarta interfaccia usa Qt Quick e lo stesso gestore C++ della prima. In Python i binding condividono il gestore e il modulo dei prodotti. Le operazioni grafiche avvengono in memoria.

![Confronto fra le viste del progetto](schermate/atlante-qt.png)

[Prelievo a 390 px](schermate/atlante-qt-telefono.png) · [Widgets](schermate/qt-widgets.png) · [Qt Quick](schermate/qt-quick.png) · [PySide6](schermate/qt-pyside.png) · [PyQt6](schermate/qt-pyqt.png)

## Schede e riferimenti

- 40 esercizi C++20 con uscita confrontata in Release. Memoria, puntatori, riferimenti, contenitori, algoritmi, classi, template, concorrenza.
- 48 schede per 12 operazioni in quattro interfacce. 27 schede per Designer, controlli, SQL, REST e JSON. 6 per CMake e distribuzione. Gli 81 frammenti sono classificati come compilati nel contesto del progetto. Le prove dei programmi completi sono riportate separatamente.
- Gli indici del kit Qt 6.12.0 aggiungono 26.531 righe per C++ e 5.197 per QML. L’estrattore legge identificatori e firme pubbliche attive e documentate negli indici QDoc installati. Esclude il testo delle guide. Le righe possono includere sovraccarichi. Le firme non equivalgono a una verifica della compatibilità con tutte le versioni.
- Totale locale di 15.899 voci, 1.285 argomenti, 131 cataloghi, 19 aree, 72 moduli API per 50 cataloghi, 605.956 righe di indice. I 595 collegamenti diretti alle API hanno destinazioni presenti. Nessun identificatore duplicato o perso rispetto a `951b313`.

## Collaudo dei programmi

Windows x64, CMake con Ninja, MinGW 13.1, Qt 6.12.0, Python 3.13.17 con PySide6 e PyQt6 6.12.1. Compilazione dei sorgenti estratti in una cartella separata. Il successivo aggiornamento del solo LEGGIMI per la distribuzione è stato controllato confrontando i restanti 22 file dello ZIP con l’estrazione provata.

- CTest ha superato i quattro gruppi di prove. Il programma da terminale controlla 40 risultati. Per ciascuna delle quattro finestre 40 scenari verificano campi, esito, conteggio, prima riga e totale. Sono inclusi i limiti numerici, un nome con apostrofo e accento, errori di formato, duplicati, selezione ambigua, conferma e annullamento. I test impostano il testo direttamente e attivano i pulsanti con QTest o click. Schermate offscreen esaminate. Le tre schermate Widgets iniziali hanno lo stesso SHA-256. Resta da controllare l’uso manuale su desktop con DPI e tecnologie assistive reali.
- SQLite, PostgreSQL 18, MySQL 8.0 e SQL Server LocalDB 17 con ODBC 17. Database isolati. Per ogni motore lettura e scrittura, vincolo univoco, rollback, accenti, prelievo condizionato e riapertura con 4,90 euro. Il plugin QMYSQL compilato nella cache locale è separato dal kit e dallo ZIP. Dopo aver individuato un processo figlio MySQL ancora attivo nella prima prova, l’arresto avviene con mysqladmin sull’istanza temporanea. Nuova esecuzione completata.
- Axum con campione SQLite su loopback. Qt Network restituisce tre prodotti e 12,40 euro. Le due finestre C++ ripetono i 40 casi ciascuna dopo la lettura. Cinque risposte di prova vengono respinte per stato 404, reindirizzamento, JSON malformato, duplicati o campi assenti. Python usa dati incorporati. Nessun client invia modifiche al servizio.
- Il primo tentativo di installazione senza il kit nel PATH non comprendeva la piattaforma offscreen e Qt SQL. La guida ora indica entrambi gli eseguibili e i plugin qoffscreen e qsqlite. In una seconda cartella con il PATH limitato alle directory di sistema sono passate le 80 verifiche grafiche C++ e la prova SQLite. Lo ZIP contiene solo sorgenti, prove e istruzioni.

## Lettore e tempi

- Build severa e controllo dei contenuti senza errori o avvisi. 93 test Node superati, 104 controlli Edge superati e 19 controlli su HTTP locale superati. Il manuale estratto, il file principale e la copia statica di prova hanno lo stesso SHA-256.
- Edge offline ha confrontato le 121 schede con il codice e i 40 casi con i valori attesi. Controllati anche il download, cinque collegamenti API e i layout a 320, 390, 768, 1024 e 1360 px. Superate le verifiche indipendenti di spazio personale, backup, Python, WPF, Avalonia, MAUI, Blazor e Rust. Il controllo generale di accessibilità comprende nomi accessibili, scorciatoie e contrasto su pagine campione.
- 639 domande, primo posto 87,8%, primi tre 99,1%, primi cinque 100%. Media 22,9 ms, massimo 290,8 ms. Obiettivi almeno 95% nei primi cinque e media sotto 60 ms. Nel ciclo precedente la media era 22,9 ms su 624 domande. Per i 15 nuovi casi con indice pronto, cinque ripetizioni, mediana 11,0 ms e p95 20,5 ms. In Edge a 1360 px, 30 cambi di operazione fino al fotogramma successivo al ridisegno, mediana 34,2 ms e p95 35 ms.
- Primo disegno e indice in Edge, mediane su tre aperture 259 e 481 ms contro 243 e 443 ms nel ciclo Rust, entro le soglie di 600 e 1.500 ms. Con rallentamento CPU quattro volte 1.371 e 2.488 ms. Nessuna misurazione su produzione.

## Ripetere le verifiche

Dalla radice del progetto con i kit indicati nella guida e i moduli Node del Prontuario. Per le prove esterne servono i server di test locali, il driver MySQL, il binario Rust e le relative librerie client nel PATH.

```powershell
$env:PP_BROWSER='msedge'
python -B strumenti/qt-indici.py
node --input-type=module -e "import {prova} from './strumenti/prova.mjs';const r=await prova({cataloghi:['qt','qml','cpp','pyqt','pyside','cmake'],forza:true,seleziona:id=>id.includes('.banco-')});process.exitCode=r.falliti.length?1:0"
node strumenti/prova-qt-servizi.mjs
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-qt-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Passa a prova-qt-browser.mjs la cartella di estrazione come ultimo argomento per ripetere la verifica sullo ZIP.

## Stato della pubblicazione

Anteprima locale. Restano 45 cataloghi introduttivi, copertura e confronto delle API stabili e LTS, diritti di redistribuzione e prove native elencate nella roadmap. La consegna finale con Cerebro, main, produzione e Drive è ancora aperta.

## SHA-256

- Manuale `ce6f8804627f51a15b7816fa38ba5cfd00cdaaa6e789ca7117bab1a486e3153f`
- Sorgenti Qt `43e57f7bd9d42e509ebe39c95d96942ddadf121c02bcca90c093318134312f5c`
- ZIP offline `28e837e4d1d24852fae7b5efb83db832397a10b02fc1b43babee97ca6570867d`
