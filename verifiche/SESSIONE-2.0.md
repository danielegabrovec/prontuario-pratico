# Prontuario Pratico 2.0 · verifica locale del 25 dicembre 2026

Per lo stato corrente vedi il [rilascio intermedio del ciclo 12](RILASCIO-12.md). Le informazioni seguenti descrivono il primo ciclo. Questa prima rilevazione precede il [secondo ciclo dedicato a WPF e Avalonia](LABORATORI-DESKTOP.md), che aggiorna i conteggi. Il [rapporto interattivo](copertura.html) mostra ciò che è disponibile catalogo per catalogo, con i collegamenti alle voci e agli indici delle API.

## Versioni e provenienza

- Git locale e remoto di riferimento su main al commit `951b313464b03b92776d86dfc9a7b253d44b0a02`. La release GitHub v1.1 ha due allegati. L'impronta SHA-256 del manuale in produzione coincideva con quella del file 1.1 prima dei lavori.
- La cartella Drive individuata dal registro della collana contiene 14 elementi diretti, compresi manuale e ZIP della versione precedente. In questa fase è stata letta, senza aggiornamenti.
- L'edizione 2.0 usa lo stesso insieme di dati per sito e ZIP. Il [lettore](../manuale.html) incorpora le schede pratiche. Gli indici documentali vengono caricati dai file locali in `moduli`. Se manca un file, la ricerca segnala il modulo e continua sugli altri.
- I dati personali risiedono nel browser. Il backup JSON comprende schede, preferiti, raccolte, note, codice e ricerche. La cronologia generale e le impostazioni grafiche del browser restano locali.

## Cambiamenti verificati

1. Il confronto con il blob del commit 1.1 non rileva voci o argomenti perduti. Le collezioni sono suddivise in 13 cataloghi. Python passa da 754 a 794 voci. I 49 metodi delle cinque collezioni negli indici 3.13.17 e 3.15 rimandano a esempi con esito di esecuzione. Il runtime utilizzato è Python 3.13.17.
2. Una scheda mantiene la propria identità passando tra le tre modalità di navigazione. È stato ripreso dal progetto di riferimento il criterio di una scheda per chiave. Le prove su deduplicazione, selezione, affiancamento e riapertura sono state ripetute qui.
3. Il lettore riconosce le firme qualificate e il segnale ereditato `QPushButton.clicked`. La ricerca distingue esempi e API. Gli indici comprendono nomi, firme, provenienza e versione, con profondità variabile. [Inventari e scarti](inventari.json).
4. Nell'archivio estratto con spazi nel percorso sono stati provati i tre indici, il passaggio riga → API → Indietro, il pannello al 42%, gli appunti, il confronto di due voci e quello di due firme, l'importazione ripetuta del backup in un profilo pulito e un modulo deliberatamente irraggiungibile.
5. Le modifiche non persistenti restano leggibili in memoria e il lettore mostra un avviso. Il programma di prova degli esempi passa ai processi figli un elenco ristretto di variabili d'ambiente.

## Verifiche e limiti

Il controllo strutturale ha rilevato 15.299 schede e 15.834 esempi. Gli esiti per singolo esempio comprendono 11.894 esecuzioni, 1.883 compilazioni o controlli dei tipi, 672 controlli di sintassi e 1.385 voci documentali. Sono inclusi i risultati storici ancora validi. L'esecuzione di tutti gli esempi su tutte le piattaforme non è stata ripetuta. Gli stati della tabella nel lettore riguardano le singole schede, che possono contenere più esempi.

Il test supplementare compila in classi di prova i frammenti WPF e Avalonia, verifica la sintassi di 19 esempi Python, preme il pulsante PyQt6 fuori schermo e verifica la durata del WAV prodotto da FFmpeg. Per Azure e Google Cloud usa client simulati. Per AWS si elabora la risposta sintetica di una pagina. Nessuna risorsa cloud viene creata.

Sono passati 93 test automatici senza esclusioni, 104 controlli del lettore in Edge e 19 controlli del sito su un server locale isolato. Con 488 domande il primo risultato atteso compare al primo posto nell’85,9% dei casi, nei primi tre nel 98,8% e nei primi cinque nel 100%. Tempo medio di ricerca 26,1 ms, massimo 213,8 ms. I dati misurano il motore delle schede pratiche. Gli indici API sono stati provati separatamente.

## Tempi misurati

Windows, Edge senza finestra, area di 1360 × 840 pixel, file locale con rete disabilitata. Per cinque aperture consecutive il p95 con rango superiore coincide con il massimo.

| Misura | 1.1 mediana | 2.0 mediana | 1.1 p95 | 2.0 p95 |
|---|---:|---:|---:|---:|
| Primo disegno | 178 ms | 215,4 ms | 215,3 ms | 239,9 ms |
| Indice pronto | 601 ms | 425,9 ms | 679,5 ms | 495,1 ms |

Il primo disegno è più lento. Precalcolare le frequenze delle parole durante la generazione riduce il tempo di preparazione dell'indice. Nel collaudo a tre avvii la mediana è stata 251 e 441 ms, con CPU rallentata quattro volte 1.326 e 2.500 ms. Le soglie sono 600 e 1.500 ms a velocità normale, 3.000 ms per ciascuna misura a velocità ridotta.

## Vincoli prima del rilascio

- Le 52 nuove sezioni hanno una prima scheda pratica ciascuna. Resta la revisione editoriale approfondita delle 76 sezioni precedenti e l'estensione delle nuove schede.
- 57 pacchetti distribuiti su 43 cataloghi comprendono 540.193 righe tra dichiarazioni, varianti, elementi di più versioni e riferimenti. Restano 85 cataloghi privi di indice separato, inclusi alcuni che descrivono strumenti, comandi o formati. Occorre chiudere per ogni tecnologia il confronto tra API pubbliche e versioni stabili e LTS. I dati dei tipi, dei file XML e delle dichiarazioni locali possono contenere membri interni o duplicati.
- Dodici richieste di inventari Sphinx sono state rifiutate con HTTP 403. Per alcuni pacchetti sono disponibili in alternativa le firme locali. L'indice richiesto per PySide6 6.5 rispondeva con il numero 6.12.0. Gli inventari MQTT e MicroPython non dichiaravano un numero verificabile. Questi tre inventari sono stati esclusi.
- La verifica dei diritti per la redistribuzione dei singoli indici di terze parti è ancora aperta. Restano da verificare i progetti nativi per le piattaforme non disponibili, le prove su dispositivi fisici e l'effettiva equivalenza degli esempi per le diverse versioni. Non pubblicare il pacchetto come completo.

## Riproduzione

Dalla radice del progetto in PowerShell, con gli ambienti della versione precedente disponibili, eseguire i comandi nell'ordine indicato. L'indice già generato è incluso. Le operazioni seguenti non usano le copie pubblicate.

```powershell
$env:PP_BROWSER = 'msedge'
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
node strumenti/verifica.mjs --seme 702
python -B strumenti/prova-estensioni.py
python -B strumenti/pacchetto.py
node strumenti/sito.mjs --prova
```

Per collaudare lo ZIP, usare `node strumenti/prova-atlante.mjs` seguito dal percorso del manuale estratto stampato da `pacchetto.py`, fra virgolette. Il sito isolato si trova in `tmp/sito-prova/static`. Servire quella cartella su loopback e passare il relativo URL, con barra finale, a `node strumenti/prova-online.mjs`.

Per rigenerare gli indici in un ambiente separato, controllare le versioni dei pacchetti locali indicate da `strumenti/indici-api.py`. Il programma `strumenti/inventari.py` accede in lettura agli inventari pubblici e conserva la cache fuori dalla distribuzione. Gli estrattori `firme-web.mjs`, `firme-python.py` e `firme-rust.py` lavorano sugli SDK locali. La rigenerazione completa richiede gli strumenti specificati anche in `strumenti/prova-ambiente` e il confronto con le versioni del registro.
