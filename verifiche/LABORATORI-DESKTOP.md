# Secondo ciclo della versione 2.0 · WPF e Avalonia

Il [lettore locale](../manuale.html) include 15.377 voci in 128 cataloghi e 19 aree. Tra i nuovi cataloghi, 50 sono ancora introduttivi. Rimangono da completare il censimento pubblico delle API per stabile e LTS, le verifiche di redistribuzione e le prove delle piattaforme non disponibili. La versione pubblicata resta la 1.1.

## Cosa aprire

- [Due progetti .NET con sorgenti](../moduli/laboratori-desktop.zip)
- [Istruzioni ed esempio del saluto](../strumenti/desktop/LEGGIMI.md)
- [Schermata del confronto](schermate/atlante-wpf-avalonia.png)
- [Copertura dei cataloghi e versioni rilevate](copertura.html)

## Risultato

Da **WPF e Avalonia** nella home o dalla pagina Confronta si passa tra 40 operazioni parallele. I due cataloghi erano partiti da una voce ciascuno. Le 78 nuove voci sono organizzate in controlli, disposizione, elenchi e dati, eventi e validazione, stili e accessibilità. La coppia iniziale resta disponibile agli stessi indirizzi. Ogni esempio ha una scheda e un collegamento all’indice API.

La struttura dei due progetti nasce dai file Markdown in `contenuti/3-desktop`. Ogni finestra separa la vista dal codice C#. Le procedure in `strumenti/desktop/stimoli.mjs` guidano le interazioni nei casi che prevedono clic o modifiche dei dati. La verifica di ogni esempio confronta il testo prodotto con quello atteso. Un cambio del generatore o degli stimoli invalida la cache delle prove.

### Casi corretti durante lo sviluppo

- Il testo «IT-428» produce «428» sia con `Select(3, 3)` in WPF sia con i due estremi 3 e 6 in Avalonia.
- La lettura immediata di un binding WPF nel costruttore restituiva testo vuoto. Nel laboratorio la lettura avviene dopo il trasferimento dei dati da parte del dispatcher.
- Il filtro dei nomi prova tre stati. Il testo «an» trova due righe, «zz» non ne trova nessuna e il campo vuoto le ripristina tutte e tre.
- I termini «avalonia watermark» e «wpf combobox» sono stati associati alle schede pertinenti. Le 26 nuove domande mirate hanno trovato la voce attesa al primo posto.

## Prove effettuate

| Prova | Risultato |
|---|---|
| Compilazione e prova WPF in STA su Windows | 40/40 |
| Compilazione e prova Avalonia 12.2.2 senza schermo | 40/40 |
| Ricompilazione dai progetti estratti con pacchetti NuGet locali | 80/80 |
| Confronto tra codice mostrato, uscita e sorgenti scaricati | 40 coppie |
| Collegamenti dalle schede agli indici nel manuale | 146 validi, nessun riferimento assente |
| Test del lettore e degli strumenti | 93/93, nessuna esclusione |
| Browser sul file locale | 104/104 |
| Sito statico su loopback | 19/19 |
| Ricerca | 514 domande, primo posto 86,4%, primi cinque 100%, media 22,6 ms |
| Avvio in Edge, mediana di tre aperture | primo disegno 240 ms, indice 439 ms |
| Avvio con CPU rallentata quattro volte | primo disegno 1.178 ms, indice 2.212 ms |

Prova del confronto in Edge a 320, 390, 768, 1.024 e 1.360 pixel, inclusi rientro dalla scheda API e download dello ZIP senza rete. Gli 80 casi sono stati eseguiti su controlli reali senza finestre visibili. Il collaudo non certifica la resa grafica di ogni finestra nativa, l’uso con un lettore di schermo o altre piattaforme.

## Riproduzione

Dalla radice del progetto, con le dipendenze dei laboratori già presenti nella cache NuGet e quelle Node degli strumenti installate, eseguire in PowerShell quanto segue.

```powershell
$env:PP_BROWSER = 'msedge'
node strumenti/prova.mjs wpf avalonia --forza
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/prova-desktop.mjs
python -B strumenti/desktop/verifica-zip.py
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
node strumenti/verifica.mjs --seme 702
python -B strumenti/pacchetto.py
```

Per ripetere il controllo sull’estrazione finale, passare al primo collaudo desktop il percorso di `manuale.html` stampato da `pacchetto.py`. Il programma Python di verifica dei progetti accetta come argomento la copia estratta di `moduli/laboratori-desktop.zip` e ne confronta i byte con la build prima di eseguirla.

## Impronte della copia collaudata

- Manuale e copia del sito locale — `c0788cc6fb719dcf8c363e04820ccab54b9f55e6eebd54c127dcc0e5d1cb8fb9`
- Progetti .NET — `556db213ae4011545a044cabaa0c5b321b5a87b28f78f3314e24a3b81d28e404`
- Pacchetto offline completo di questa anteprima — `401c2f2fa591608ec1e265a9df81ff62c6263deca8a11063e34d57447af5bfe1`
