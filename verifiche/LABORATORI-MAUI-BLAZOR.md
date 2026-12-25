# Terzo ciclo della versione 2.0 · .NET MAUI e Blazor

Il lettore locale comprende 15.455 voci in 128 cataloghi e 19 aree. Le due nuove serie portano da una a 40 le schede di ciascun framework. Sono disponibili [i sorgenti dei laboratori](../moduli/laboratori-maui-blazor.zip), la [guida all’esecuzione](../strumenti/interfacce/LEGGIMI.md) e il [rapporto di copertura](copertura.html).

## Percorso di prova

Apri [il lettore](../manuale.html), premi **MAUI e Blazor** e scegli **Salutare con nome e cognome**. A sinistra trovi la pagina MAUI in XAML e il suo costruttore C#. A destra trovi il componente Razor e la classe parziale. Le due uscite devono coincidere sia per il contatto completo sia quando il cognome manca.

Il menu offre 40 coppie. La prima conserva i due esempi introduttivi del pulsante, con effetti diversi. Le altre 39 mostrano operazioni corrispondenti. Sono coperti campi e selezioni, validazione, formati italiani, dati e raccolte, interazione e layout. Il confronto esistente tra WPF e Avalonia resta disponibile.

## Risultati

| Controllo | Evidenza locale |
|---|---|
| MAUI per Windows | Applicazione compilata su .NET 11 |
| MAUI per Android | Compilazione riuscita, zero errori e avvisi. APK di debug generato senza installazione |
| Logica e viste MAUI | 40 casi eseguiti con i controlli in memoria, XAML e codice C# delle pagine originali |
| Blazor Server | 40 casi interattivi in Edge su loopback, build Release |
| Verifica dal pacchetto estratto | Stessi 80 esiti, nuova compilazione Windows e Android |
| Consultazione offline | Sorgenti e uscite confrontati per tutte le coppie, inclusa la serie WPF e Avalonia. Larghezze 320, 390, 768, 1.024 e 1.360 pixel |
| Indice MAUI | 8.469 registrazioni da cinque pacchetti Microsoft 11.0.0, 7.833 nomi distinti |
| Copertura generale | 58 moduli per 44 cataloghi. 226 collegamenti dalle schede senza riferimenti mancanti |
| Regressioni | 93 test automatici senza esclusioni, 104 controlli sul lettore e 19 sul sito locale superati |
| Ricerca | 546 domande, primo posto 87,2%, primi tre 98,9%, primi cinque 100%. Media 23,5 ms, massimo 584,9 ms |
| Campione mirato | 32 nuove domande MAUI e Blazor al primo posto. Su Node, con indice preparato, mediana 7,4 ms e p95 23,7 ms |
| Avvio del lettore | Mediana su tre avvii di Edge, primo disegno 259 ms e indice 458 ms. Con CPU rallentata quattro volte 1.153 e 2.152 ms |

La prova MAUI senza schermo non misura l’interazione su un dispositivo fisico, l’aspetto nativo su Windows o l’accessibilità con lettore di schermo. Blazor è stato verificato in modalità interattiva sul server. L’applicazione web richiede il processo locale per elaborare gli eventi. La consultazione delle schede nel manuale resta offline.

## Correzioni

- Per la validazione degli orari il programma esclude esplicitamente le 24 prima di convertire la stringa. Il caso con 24:00 è stato provato accanto a 09:30.
- La prova web usa le risorse della pubblicazione locale. Verifica sia la risposta del componente sia gli errori in console. Il server temporaneo si arresta a fine prova.
- Nella ricerca il titolo esatto precede gli altri risultati prima dell’applicazione del limite. I titoli «Attivare React Compiler» e «Attivare React Compiler nel progetto» hanno ora prove dedicate.

## Riproduzione delle prove sui sorgenti

Per usare i progetti come lettore segui la guida inclusa. Per lavorare invece sul generatore, prepara la cache locale delle dipendenze in una cartella separata dal pacchetto di distribuzione. Dalla radice del repository, con SDK .NET 11 e workload di Windows e Android già installati, usa PowerShell. I comandi di ripristino possono richiedere Internet.

```powershell
$env:PP_BROWSER = 'msedge'
$env:NUGET_PACKAGES = Join-Path (Get-Location) '.cache/pacchetti-maui'
$prove = Join-Path (Get-Location) ('tmp/ripristino-' + [guid]::NewGuid())
Expand-Archive -LiteralPath 'moduli/laboratori-maui-blazor.zip' -DestinationPath $prove
dotnet restore "$prove/maui/App/Laboratorio.csproj"
dotnet restore "$prove/maui/Android/Android.csproj"
dotnet restore "$prove/maui/Prove/Prove.csproj"
dotnet restore "$prove/blazor/AtlanteBlazor.csproj"
node strumenti/prova.mjs maui blazor --forza
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/prova-desktop.mjs manuale.html --interfacce
node strumenti/interfacce/verifica-zip.mjs . --android
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
python -B strumenti/pacchetto.py
```

Per ripetere la verifica sull’archivio offline estratto, passa il percorso del suo manuale al programma prova-desktop.mjs e la cartella contenente quel manuale a verifica-zip.mjs. Il secondo programma controlla che i byte dello ZIP di progetto coincidano con quelli generati.

## Limiti di rilascio

Restano 48 cataloghi introduttivi. Il riferimento API è parziale e il controllo delle versioni stabili e LTS e dei diritti di redistribuzione rimane aperto. Nessuna pubblicazione della nuova edizione.

## Impronte SHA-256

- Manuale e copia del sito locale — `8c8379b6d10ca8608b701ca7f1e9be43e60c0c0e6a2b5690500d857e98f5788a`
- Progetti MAUI e Blazor — `472b3f21ddc2f9431a839b2abaa3e32599fef0a815b090876e6a4ca3c62b6586`
- Pacchetto offline — `6a2816c165b0921ae9a4e866649c56595c8e2c27291f3d385493a2c4f8b9ac3e`
