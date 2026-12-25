# Quarto ciclo · Interfacce Python, API e database

Il [Prontuario locale](../manuale.html) contiene 15.662 voci in 131 cataloghi e 19 aree. Questa tappa aggiunge 207 schede pratiche. Gli indici API e la revisione editoriale generale restano parziali.

## Percorso di prova

Apri **Interfacce Python** dalla pagina iniziale. Scegli un’operazione dal menu, aggiungi QML o nascondi le colonne che non ti servono. La scelta dei framework viene ricordata nel browser. In ogni colonna apri **Vista e preparazione** per i comandi e i sorgenti della vista. Il codice di logica resta in primo piano e puoi copiarlo separatamente.

- [Laboratori Python](../moduli/laboratori-python.zip) e [guida](../strumenti/python-gui/LEGGIMI.md)
- [FastAPI, Razor Pages e SQL Server](../moduli/laboratori-servizi.zip) e [guida](../strumenti/python-gui/SERVIZI.md)
- [Indice filtrabile della copertura](copertura.html)

## Contenuti e prove

| Sezione | Evidenza |
|---|---|
| Tkinter | 40 laboratori aggiunti, 142 voci complessive |
| PySide6 Widgets | 40 laboratori aggiunti, 160 voci complessive |
| PyQt6 | 40 laboratori aggiunti alla scheda di avvio |
| QML e Qt Quick | 40 laboratori con vista QML e collegamento Python |
| FastAPI | 20 casi ASGI con HTTPX, 19 nuovi |
| Razor Pages | 10 pagine .cshtml e relative classi PageModel, eseguite su ASP.NET Core 11 |
| SQL Server | 14 query con dati temporanei su SQL Server 2025 LocalDB |
| MySQL e MariaDB | 4 query JOIN nuove eseguite su MariaDB 12.3.3. Il motore MySQL non è stato provato separatamente |

Il pacchetto Python contiene 160 esempi. Ogni gruppo ha otto casi su campi, validazione, elenchi, eventi e SQLite. Il programma avvia un solo binding grafico per processo e il lettore usa una sola scheda per identificatore. Le prove invocano controlli reali senza mostrare finestre. Sono stati controllati anche il conflitto sul nome univoco, il rollback dell’intera transazione e la riapertura di una connessione a un file temporaneo. Il file dimostrativo usato a mano resta separato.

Sono state ispezionate fuori schermo le finestre del saluto in [PySide6](schermate/laboratorio-pyside.png), [PyQt6](schermate/laboratorio-pyqt.png) e [QML](schermate/laboratorio-qml.png) con il font Segoe UI caricato esplicitamente per la cattura. Non è stato svolto un esame visivo di tutte le finestre native. La verifica in Edge copre il lettore e la corrispondenza del codice copiato con gli esempi scaricati.

## Risultati del collaudo

- Zero errori e avvisi strutturali. Nessun identificatore duplicato o perso rispetto alla 1.1. 416 collegamenti controllati tra schede e indici.
- 93 test automatici superati, senza esclusioni. 586 ricerche, primo posto 87,4%, primi tre 99%, primi cinque 100%. Media 20,5 ms, massimo 206,6 ms.
- 104 controlli del lettore superati in Edge. Su tre aperture la mediana per primo disegno e indice è 248 e 451 ms. A CPU rallentata quattro volte è 1.148 e 2.066 ms.
- 19 controlli superati sul sito statico isolato. Confronti Python provati su sei larghezze tra 320 e 1.550 pixel. I due confronti .NET precedenti continuano ad aprire i rispettivi progetti.
- Lo ZIP estratto ha superato la verifica dei 160 esempi Python, 20 casi FastAPI e 10 risposte Razor. Il testo dei 14 file SQL è stato confrontato con le query provate in LocalDB. La verifica del codice distingue il sorgente principale dai blocchi della vista e dai comandi PowerShell.
- I registri completi contano 12.262 esempi eseguiti, 1.883 compilati, 672 controllati sintatticamente e 1.380 documentali. Sono inclusi i risultati storici ancora validi.

## Riproduzione

Windows con Python 3.13.17, Tk 8.6.15, PySide6 e PyQt6 6.12.1, SQL Server LocalDB 17, sqlcmd, SDK .NET 11 e cache NuGet già preparata. Le guide interne ai pacchetti descrivono l’avvio per il lettore. Per ripetere il collaudo dei sorgenti usa PowerShell dalla radice.

```powershell
$env:PP_BROWSER = 'msedge'
python -m pip install --target .cache/fastapi-lab fastapi==0.168.4 uvicorn==0.58.0 httpx==0.29.0
node strumenti/prova.mjs tkinter pyside pyqt qml --paralleli 3
node strumenti/prova.mjs fastapi razor sqlserver --forza
python -IB strumenti/python-gui/indici.py
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
node strumenti/verifica.mjs --seme 702
python -B strumenti/pacchetto.py
node strumenti/prova-python.mjs
python -B strumenti/python-gui/verifica-zip.py
```

Per gli ultimi due comandi puoi indicare come argomento la cartella estratta che contiene manuale.html. Il test delle query crea un’istanza LocalDB dal nome univoco, esegue le query nel solo tempdb, poi arresta ed elimina l’istanza creata. Gli esempi FastAPI usano un trasporto in memoria. Razor apre un server temporaneo sul solo loopback.

## Prima della pubblicazione

La copertura è ancora parziale. Ci sono 46 cataloghi introduttivi, fra cui GPUI. Sono presenti 63 pacchetti di riferimento su 47 cataloghi con 561.130 righe tra nomi, firme e versioni. Per Qt Quick l’indice osserva i metaoggetti di un insieme selezionato di componenti. Non equivale al censimento completo delle API pubbliche di Qt. Verificare versioni stabili e LTS, condizioni di redistribuzione e ambienti mancanti prima del rilascio.

## Impronte SHA-256

- Manuale — `7058b9773ce8186a574cd53ae56332acd98d3f8789a76c0dcecdfe6c9984250e`
- Progetti Python — `d52806e13d93bf3b77a02a1e7c49e3588bb0dbc5578fb0b90daf1a010a2ed002`
- Progetti servizi — `6a255bca2aa196b8ec2826776348a163f4f92e15c894b594a12e656f2095b1a1`
- Anteprima offline — `12c3ea9505560fc30e25846da905694362f5f9b83c4fef3517e25fbaafdf3435`
